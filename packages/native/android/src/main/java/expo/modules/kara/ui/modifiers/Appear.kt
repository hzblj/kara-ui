package expo.modules.kara.ui.modifiers

import android.provider.Settings
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.LayoutModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.ui.ModifierRegistry
import java.io.Serializable
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private const val APPEAR_MODIFIER = "appear"

/**
 * How an appearing view moves: a spring (`dampingRatio` and `stiffness`, what `springPhysics` makes of a kara spring
 * token) or `duration` milliseconds along the cubic bézier `easing`. JS resolves the motion tokens into it, so nothing
 * here knows their values. Without one a view moves on a spring without bounce.
 */
class AppearCurveRecord(
  @Field val type: String = "spring",
  @Field val dampingRatio: Float = Spring.DampingRatioNoBouncy,
  @Field val stiffness: Float = Spring.StiffnessMediumLow,
  @Field val duration: Int = 250,
  @Field val easing: List<Float>? = null
) : Record, Serializable

/** A one-shot enter, as JS describes it: `delay` in milliseconds, `offsetY` in dp, positive from below. */
class AppearParams(
  @Field val delay: Float = 0f,
  @Field val fromScale: Float = 1f,
  @Field val offsetY: Float = 0f,
  @Field val curve: AppearCurveRecord? = null
) : Record, Serializable

/** The curve as plain values, so two elements with the same motion compare equal and Compose can skip the update. */
private data class AppearCurve(
  val spring: Boolean,
  val dampingRatio: Float,
  val stiffness: Float,
  val duration: Int,
  val easing: List<Float>?
) {
  fun spec(): AnimationSpec<Float> {
    if (spring) {
      return spring(dampingRatio = dampingRatio, stiffness = stiffness)
    }
    val bezier = easing?.takeIf { it.size == 4 }?.let { CubicBezierEasing(it[0], it[1], it[2], it[3]) }
    return if (bezier != null) tween(durationMillis = duration, easing = bezier) else tween(durationMillis = duration)
  }

  companion object {
    fun of(record: AppearCurveRecord?): AppearCurve {
      val curve = record ?: AppearCurveRecord()
      return AppearCurve(curve.type != "timing", curve.dampingRatio, curve.stiffness, curve.duration, curve.easing)
    }
  }
}

/**
 * A one-shot enter: the composable fades in from `fromScale` and `offsetY` below its place (above it when negative),
 * `delay` milliseconds after it is attached, on `curve`. The same motion as the iOS `appear` modifier.
 *
 * A `Modifier.Node`, which the Compose docs recommend over `composed {}` (that one runs a composition for every element
 * and cannot be skipped): the node owns an `Animatable` started in `onAttach`, so it plays once per attach and never on
 * a prop update, and reads it only inside `placeWithLayer`, so a frame redraws the layer without recomposing or laying
 * out again. Reduce Motion is JS's to apply (`nativeEntering` in `@hzblj/kara-sx` sends a plain fade); with "Remove
 * animations" (animator duration scale 0) it snaps to the end.
 *
 * Registered as `appear` (`ModifierRegistration`); kara's own composables use `Modifier.appear(params)`.
 */
internal fun registerAppearModifier() {
  ModifierRegistry.register(APPEAR_MODIFIER) { map, _, _, _ ->
    Modifier.appear(recordFromMap<AppearParams>(map))
  }
}

/** `params`, `extraDelayMillis` later: one part of a stagger. */
internal fun Modifier.appear(params: AppearParams, extraDelayMillis: Int = 0): Modifier =
  this then AppearElement(
    delayMillis = params.delay.toInt() + extraDelayMillis,
    fromScale = params.fromScale,
    offsetY = params.offsetY.dp,
    curve = AppearCurve.of(params.curve)
  )

private data class AppearElement(
  val delayMillis: Int,
  val fromScale: Float,
  val offsetY: Dp,
  val curve: AppearCurve
) : ModifierNodeElement<AppearNode>() {
  override fun create() = AppearNode(delayMillis, fromScale, offsetY, curve)

  override fun update(node: AppearNode) {
    node.fromScale = fromScale
    node.offsetY = offsetY
  }

  override fun InspectorInfo.inspectableProperties() {
    name = APPEAR_MODIFIER
    properties["delayMillis"] = delayMillis
    properties["fromScale"] = fromScale
    properties["offsetY"] = offsetY
  }
}

private fun lerp(start: Float, stop: Float, fraction: Float) = start + (stop - start) * fraction

private class AppearNode(
  private val delayMillis: Int,
  var fromScale: Float,
  var offsetY: Dp,
  private val curve: AppearCurve
) : Modifier.Node(), LayoutModifierNode, CompositionLocalConsumerModifierNode {
  private val progress = Animatable(0f)

  override fun onAttach() {
    val resolver = currentValueOf(LocalContext).contentResolver
    val animationsOff = Settings.Global.getFloat(resolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f

    coroutineScope.launch {
      if (animationsOff) {
        progress.snapTo(1f)
        return@launch
      }

      delay(delayMillis.toLong())
      progress.animateTo(1f, curve.spec())
    }
  }

  override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
    val placeable = measurable.measure(constraints)

    return layout(placeable.width, placeable.height) {
      placeable.placeWithLayer(0, 0) {
        val value = progress.value
        val scale = lerp(fromScale, 1f, value)

        alpha = value
        scaleX = scale
        scaleY = scale
        translationY = lerp(offsetY.toPx(), 0f, value)
      }
    }
  }
}

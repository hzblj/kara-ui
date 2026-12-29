@file:OptIn(ExperimentalMaterial3ExpressiveApi::class)

package expo.modules.kara.ui.contentunavailable

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.currentRecomposeScope
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import expo.modules.kara.ui.icon.resourceId
import expo.modules.kara.ui.modifiers.AppearParams
import expo.modules.kara.ui.modifiers.appear
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ComposableScope
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.ExpoComposeView
import expo.modules.ui.UIComposableScope
import expo.modules.ui.applyTestTag
import expo.modules.ui.composeOrNull
import expo.modules.ui.resolveFontFamily
import java.io.Serializable

private val IconSize = 48.dp
private val IconSpacing = 16.dp
private val MessageSpacing = 4.dp
private val ActionSpacing = 24.dp
private val ChildSpacing = 8.dp
private val HorizontalPadding = 32.dp
private val VerticalPadding = 16.dp
private val ProgressSize = 24.dp

/** One of the state's texts, as the theme's variant. `fontWeight` is a weight's name, applied to the system face only. */
class ContentUnavailableTextStyle(
  @Field val fontFamily: String? = null,
  @Field val fontSize: Float = 14f,
  @Field val fontWeight: String? = null,
  @Field val lineHeight: Float = 20f
) : Record, Serializable

/**
 * How the state arrives: `block` for the whole of it, `parts` for the title, the message and the action, each one
 * `interval` milliseconds after the one before.
 */
class ContentUnavailableEntering(
  @Field val block: AppearParams? = null,
  @Field val parts: AppearParams? = null,
  @Field val interval: Int = 0
) : Record, Serializable

data class ContentUnavailableProps(
  val title: MutableState<String> = mutableStateOf(""),
  val message: MutableState<String?> = mutableStateOf(null),
  val iconName: MutableState<String?> = mutableStateOf(null),
  val actionLabel: MutableState<String?> = mutableStateOf(null),
  val actionTestID: MutableState<String?> = mutableStateOf(null),
  val loading: MutableState<Boolean> = mutableStateOf(false),
  val fill: MutableState<Boolean> = mutableStateOf(false),
  val titleStyle: MutableState<ContentUnavailableTextStyle?> = mutableStateOf(null),
  val messageStyle: MutableState<ContentUnavailableTextStyle?> = mutableStateOf(null),
  val actionStyle: MutableState<ContentUnavailableTextStyle?> = mutableStateOf(null),
  val titleColor: MutableState<Color?> = mutableStateOf(null),
  val messageColor: MutableState<Color?> = mutableStateOf(null),
  val actionColor: MutableState<Color?> = mutableStateOf(null),
  val iconColor: MutableState<Color?> = mutableStateOf(null),
  val progressColor: MutableState<Color?> = mutableStateOf(null),
  val entering: MutableState<ContentUnavailableEntering?> = mutableStateOf(null),
  val testTag: MutableState<String?> = mutableStateOf(null)
) : ComposeProps

/**
 * The empty or error state, which Material 3 has no component for, in the shape of iOS's `ContentUnavailableView`: a
 * centred column of the app's icon (a drawable by name, 48 dp), the title as a heading, the message, and a `TextButton`
 * with an underlined label as the action (`onAction`), or Material's `LoadingIndicator` in its place while `loading`.
 * React children (native views, a `Button`) go under it.
 *
 * It spans the width and takes its content's height, so a host sized to its content fits it; with `fill` it takes all
 * the space it is given and centres the content in it. With `entering` the whole column arrives with `block` and the
 * title, the message and the action follow with `parts`, one `interval` apart (the action takes the message's turn
 * when there is none).
 */
@SuppressLint("ViewConstructor")
class ContentUnavailableView(context: Context, appContext: AppContext) :
  ExpoComposeView<ContentUnavailableProps>(context, appContext) {

  override val props = ContentUnavailableProps()
  internal val onAction by EventDispatcher<Unit>()

  @Composable
  override fun ComposableScope.Content() {
    val title by props.title
    val message by props.message
    val iconName by props.iconName
    val actionLabel by props.actionLabel
    val actionTestID by props.actionTestID
    val loading by props.loading
    val fill by props.fill
    val entering by props.entering
    val testTag by props.testTag
    val titleStyle = rememberTextStyle(props.titleStyle.value)
    val messageStyle = rememberTextStyle(props.messageStyle.value)
    val actionStyle = rememberTextStyle(props.actionStyle.value)
    val titleColor = props.titleColor.value.composeOrNull ?: MaterialTheme.colorScheme.onSurface
    val messageColor = props.messageColor.value.composeOrNull ?: MaterialTheme.colorScheme.onSurfaceVariant
    val actionColor = props.actionColor.value.composeOrNull ?: MaterialTheme.colorScheme.primary
    val iconColor = props.iconColor.value.composeOrNull ?: MaterialTheme.colorScheme.onSurfaceVariant
    val progressColor = props.progressColor.value.composeOrNull ?: MaterialTheme.colorScheme.primary
    val iconId = remember(iconName) { resourceId(context, iconName) }

    val hasMessage = !message.isNullOrEmpty()
    val hasLink = !actionLabel.isNullOrEmpty()
    val hasChildren = hasChildren() && !loading
    val actionIndex = if (hasMessage) 2 else 1

    Column(
      modifier = Modifier
        .then(if (fill) Modifier.fillMaxSize() else Modifier.fillMaxWidth())
        .applyTestTag(testTag)
        .entering(entering?.block)
        .padding(horizontal = HorizontalPadding, vertical = VerticalPadding),
      verticalArrangement = Arrangement.Center,
      horizontalAlignment = Alignment.CenterHorizontally
    ) {
      if (iconId != 0) {
        Icon(
          painter = painterResource(iconId),
          contentDescription = null,
          tint = iconColor,
          modifier = Modifier.size(IconSize)
        )
        Spacer(Modifier.height(IconSpacing))
      }

      Text(
        text = title,
        style = titleStyle,
        color = titleColor,
        textAlign = TextAlign.Center,
        modifier = Modifier.semantics { heading() }.part(entering, 0)
      )

      message?.takeIf { it.isNotEmpty() }?.let { text ->
        Spacer(Modifier.height(MessageSpacing))
        Text(
          text = text,
          style = messageStyle,
          color = messageColor,
          textAlign = TextAlign.Center,
          modifier = Modifier.part(entering, 1)
        )
      }

      if (loading) {
        Spacer(Modifier.height(ActionSpacing))
        LoadingIndicator(
          modifier = Modifier.size(ProgressSize).part(entering, actionIndex),
          color = progressColor
        )
      } else if (hasLink || hasChildren) {
        Spacer(Modifier.height(ActionSpacing))
        Column(
          modifier = Modifier.part(entering, actionIndex),
          verticalArrangement = Arrangement.spacedBy(ChildSpacing),
          horizontalAlignment = Alignment.CenterHorizontally
        ) {
          if (hasLink) {
            TextButton(
              onClick = { onAction(Unit) },
              modifier = Modifier.applyTestTag(actionTestID),
              colors = ButtonDefaults.textButtonColors(contentColor = actionColor)
            ) {
              Text(
                text = actionLabel.orEmpty(),
                style = actionStyle.copy(textDecoration = TextDecoration.Underline),
                color = actionColor
              )
            }
          }
          if (hasChildren) {
            Children(UIComposableScope(columnScope = this))
          }
        }
      }
    }
  }

  @Composable
  private fun rememberTextStyle(style: ContentUnavailableTextStyle?): TextStyle =
    remember(style) {
      if (style == null) {
        TextStyle.Default
      } else {
        TextStyle(
          fontFamily = resolveFontFamily(style.fontFamily, context),
          fontWeight = if (style.fontFamily == null) fontWeightOf(style.fontWeight) else null,
          fontSize = style.fontSize.sp,
          lineHeight = style.lineHeight.sp
        )
      }
    }

  /**
   * Whether React gave it children. Read in composition, so the scope is registered first: adding or removing a child
   * invalidates it (`Children` registers the same scope, since `Column` is inline).
   */
  @Composable
  private fun hasChildren(): Boolean {
    recomposeScope = currentRecomposeScope
    return (0 until childCount).any { getChildAt(it) is ExpoComposeView<*> }
  }
}

private fun fontWeightOf(name: String?): FontWeight? = when (name) {
  "regular" -> FontWeight.Normal
  "medium" -> FontWeight.Medium
  "semibold" -> FontWeight.SemiBold
  "bold" -> FontWeight.Bold
  else -> null
}

private fun Modifier.entering(params: AppearParams?): Modifier = params?.let { appear(it) } ?: this

private fun Modifier.part(entering: ContentUnavailableEntering?, index: Int): Modifier =
  entering?.parts?.let { appear(it, index * entering.interval) } ?: this

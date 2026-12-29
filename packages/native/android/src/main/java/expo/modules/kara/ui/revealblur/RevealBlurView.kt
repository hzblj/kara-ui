package expo.modules.kara.ui.revealblur

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.RenderEffect
import android.graphics.Shader
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.view.animation.PathInterpolator
import androidx.annotation.RequiresApi
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/**
 * Blurs the React Native view it is mounted in, once, from `from` to `to` (a standard deviation in dp, as CSS's
 * `blur()` takes it) over `duration` after `delay`, along `easing`: a skeleton blurring away, its content sharpening.
 *
 * It draws nothing and takes no room: it is a child with no size, and the effect is set on its parent, so the parent's
 * own layer is blurred (Android 12+, `RenderEffect`), edges fading out (`DECAL`) instead of smearing. A
 * `ValueAnimator` on the UI thread moves the radius, so nothing crosses to JavaScript while it plays. The effect is only
 * there while it plays: the parent's render effect is cleared when the run ends or this view is removed, so a settled
 * screen draws as if it had never been there. The run is timed from the moment the view is created, which is when the
 * reveal's fades start too: attached late (a screen coming back) it picks the run up where the fades are, and once the
 * run is over it blurs nothing that has already settled. Below Android 12 it does nothing.
 */
@SuppressLint("ViewConstructor")
class RevealBlurView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  /** In dp, at the start. */
  var from = 0f

  /** In dp, at the end. */
  var to = 0f

  /** In milliseconds. */
  var duration = 400L

  /** In milliseconds, before it starts. */
  var delay = 0L

  /** Cubic bézier control points (`x1, y1, x2, y2`). */
  var easing = floatArrayOf(0.42f, 0f, 0.58f, 1f)

  private val createdAt = SystemClock.uptimeMillis()
  private var animator: ValueAnimator? = null
  private var target: View? = null
  private var isFinished = false

  init {
    setWillNotDraw(true)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      start()
    }
  }

  override fun onDetachedFromWindow() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      finish()
    }
    super.onDetachedFromWindow()
  }

  @RequiresApi(Build.VERSION_CODES.S)
  private fun start() {
    val parentView = parent as? View ?: return
    if (isFinished || animator != null || duration <= 0) {
      return
    }
    val elapsed = SystemClock.uptimeMillis() - createdAt
    if (elapsed >= delay + duration) {
      isFinished = true
      return
    }
    target = parentView
    if (elapsed < delay) {
      apply(parentView, from)
    }
    animator = ValueAnimator.ofFloat(from, to).apply {
      duration = this@RevealBlurView.duration
      startDelay = (delay - elapsed).coerceAtLeast(0L)
      interpolator = PathInterpolator(easing[0], easing[1], easing[2], easing[3])
      addUpdateListener { apply(parentView, it.animatedValue as Float) }
      addListener(object : android.animation.AnimatorListenerAdapter() {
        override fun onAnimationEnd(animation: android.animation.Animator) {
          finish()
        }
      })
      start()
      if (elapsed > delay) {
        currentPlayTime = elapsed - delay
      }
    }
  }

  @RequiresApi(Build.VERSION_CODES.S)
  private fun finish() {
    isFinished = true
    val running = animator
    animator = null
    running?.removeAllListeners()
    running?.removeAllUpdateListeners()
    running?.cancel()
    target?.setRenderEffect(null)
    target = null
  }

  /**
   * CSS's `blur()` and this API take different numbers: Skia turns a `RenderEffect` radius into a standard deviation
   * as `0.57735 × radius + 0.5` px, so the radius for a deviation is the inverse.
   */
  @RequiresApi(Build.VERSION_CODES.S)
  private fun apply(view: View, sigmaDp: Float) {
    val sigma = sigmaDp * resources.displayMetrics.density
    val radius = (sigma - SIGMA_OFFSET) / SIGMA_SCALE
    if (radius < MIN_RADIUS) {
      view.setRenderEffect(null)
      return
    }
    view.setRenderEffect(RenderEffect.createBlurEffect(radius, radius, Shader.TileMode.DECAL))
  }

  private companion object {
    const val SIGMA_SCALE = 0.57735f
    const val SIGMA_OFFSET = 0.5f
    const val MIN_RADIUS = 0.1f
  }
}

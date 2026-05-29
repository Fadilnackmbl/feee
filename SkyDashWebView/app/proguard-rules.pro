# Add project specific ProGuard rules here.
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions

# WebView with JS
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

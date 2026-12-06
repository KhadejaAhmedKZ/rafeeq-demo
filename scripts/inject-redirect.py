"""Adds two small scripts to an exported Expo index.html:

1. Deep-link restore (pairs with pages/404.html): puts back the address a refreshed
   or shared deep link had, before the app starts.
2. Phone frame (pairs with pages/index.html):
   - opened directly on a laptop -> go to the phone shell, which loads this same
     screen inside a phone (add ?frame=0 to the address to skip that);
   - running inside the phone shell -> tell the shell which screen is showing, so a
     refresh of the shell comes back to the same screen.
"""
import sys

SNIPPET = """<script>(function(){
try{var p=sessionStorage.getItem("rafeeq.redirect");if(p){sessionStorage.removeItem("rafeeq.redirect");history.replaceState(null,"",p);}}catch(e){}
var base="/"+location.pathname.split("/")[1]+"/";
var inFrame=false;try{inFrame=window.top!==window.self;}catch(e){inFrame=true;}
if(!inFrame){
  var skip=/[?&]frame=0\\b/.test(location.search);
  if(!skip&&window.innerWidth>=700){location.replace(base+"?open="+encodeURIComponent(location.pathname+location.search+location.hash));}
  return;
}
function tell(){try{parent.postMessage({rafeeqPath:location.pathname+location.search+location.hash},location.origin);}catch(e){}}
["pushState","replaceState"].forEach(function(k){var o=history[k];history[k]=function(){var r=o.apply(this,arguments);tell();return r;};});
addEventListener("popstate",tell);addEventListener("load",tell);
})();</script>"""

path = sys.argv[1]
html = open(path, encoding="utf-8").read()
if "rafeeqPath" not in html:
    html = html.replace("<head>", "<head>" + SNIPPET, 1)
open(path, "w", encoding="utf-8").write(html)

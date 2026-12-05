"""Adds the deep-link restore snippet (pairs with pages/404.html) to an exported Expo index.html."""
import sys
SNIPPET = """<script>(function(){try{var p=sessionStorage.getItem("rafeeq.redirect");if(p){sessionStorage.removeItem("rafeeq.redirect");history.replaceState(null,"",p);}}catch(e){}})();</script>"""
path = sys.argv[1]
html = open(path, encoding="utf-8").read()
if "rafeeq.redirect" not in html:
    html = html.replace("<head>", "<head>" + SNIPPET, 1)
open(path, "w", encoding="utf-8").write(html)

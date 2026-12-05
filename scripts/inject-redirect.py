"""Adds to an exported Expo index.html: the deep-link restore snippet (pairs with pages/404.html), and a
phone-width column on wide screens so the phone app keeps its phone layout on desktop."""
import sys
PHONE = """<style>@media (min-width:520px){html,body{background:#ECEAEF}#root{position:relative;max-width:430px;width:100%;margin:0 auto;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 8px 40px rgba(0,0,0,.08);overflow:hidden}}</style>"""
SNIPPET = """<script>(function(){try{var p=sessionStorage.getItem("rafeeq.redirect");if(p){sessionStorage.removeItem("rafeeq.redirect");history.replaceState(null,"",p);}}catch(e){}})();</script>"""
path = sys.argv[1]
html = open(path, encoding="utf-8").read()
if "rafeeq.redirect" not in html:
    html = html.replace("<head>", "<head>" + SNIPPET, 1)
if "max-width:430px" not in html:
    html = html.replace("</head>", PHONE + "</head>", 1)
open(path, "w", encoding="utf-8").write(html)

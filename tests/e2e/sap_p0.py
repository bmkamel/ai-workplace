"""Offline Chromium workflow. See docs/sap-training-simulator.md for setup.

Only authentication, onboarding and master-data reads use synthetic fixtures.
All transactions run in the actual routed application and browser ledger.
"""
from playwright.sync_api import sync_playwright,expect
import re, os, json

base="http://127.0.0.1:5173"
user={"id":"00000000-0000-4000-a000-000000000039","email":"student@example.invalid","role":"authenticated","app_metadata":{},"user_metadata":{}}
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"))
page=browser.new_page(viewport={"width":1360,"height":1350})
page.set_default_timeout(60000)
def intercept(route):
    url=route.request.url
    if url.startswith(base+"/"):
        return route.continue_()
    if url.startswith("http://127.0.0.1:54449/"):
        data=user if "/auth/v1/user" in url else [{"countries":{"code":"AE"}}] if "user_onboarding" in url else []
        return route.fulfill(json=data)
    route.abort()
page.route("**/*",intercept)
errors=[]
page.on("pageerror",lambda e:errors.append(str(e)[:180]))
page.add_init_script("""if(!localStorage.getItem("accountech.lang")) localStorage.setItem("accountech.lang","en");
localStorage.setItem("sb-127-auth-token", JSON.stringify({access_token:"local-test",refresh_token:"local-test",expires_at:4102444800,user:%s}));""" % json.dumps(user))
page.goto(base+"/erp-sap/me21n",wait_until="domcontentloaded")
scope=page.locator(".sap-theme")
expect(scope.get_by_label("Country pack")).to_have_value("AE",timeout=60000)
page.set_default_timeout(15000)
def field(name):
    return scope.get_by_label(name,exact=True)
def button(name):
    return scope.get_by_role("button",name=name,exact=True)
def ledger():
    return page.evaluate("""()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('bmk-sap-training-v2:'))))""")
def shot(name):
    if os.getenv("SAP_EVIDENCE"):
        scope.screenshot(path=f"{os.environ['SAP_EVIDENCE']}/{name}.png")
def go(code):
    cmd=field("Command field")
    cmd.fill("/n"+code)
    cmd.press("Enter")
    expect(scope.get_by_text(code,exact=True).first).to_be_visible()
    expect(field("Country pack")).to_have_value("AE")
    print(code,flush=True)
def commit(action="Post"):
    before=ledger()
    button("Simulate").click()
    expect(scope.get_by_role("status")).to_contain_text("Simulation only")
    assert ledger()==before
    button(action).click()
    expect(scope.get_by_role("status")).to_contain_text("Saved")
    assert ledger()!=before

field("Material").fill("MAT-1003")
field("Quantity (EA)").fill("10")
field("Net Price · AED").fill("20")
commit("Save")
go("MIGO")
field("Delivery Note").fill("DN-39")
field("Item OK").check()
commit()
go("MIRO")
field("Reference").fill("REG-39")
field("Gross · AED").fill("211")
before=ledger()
button("Post").click()
expect(scope.get_by_role("alert")).to_contain_text("gross")
assert ledger()==before
field("Gross · AED").fill("210")
commit()
shot("miro")
go("F-53")
scope.get_by_label("Vendor").select_option("V100001")
scope.get_by_role("checkbox").check()
field("Amount · AED").fill("210")
commit()
go("FBL1N")
scope.get_by_label("Status").select_option("cleared")
expect(scope.get_by_text("REG-39",exact=True)).to_be_visible()
go("VA01")
field("Customer PO").fill("SALES-39")
field("Material").fill("MAT-1003")
field("Quantity (EA)").fill("4")
field("Net Price · AED").fill("30")
commit("Save")
go("VL01N")
field("Picked Quantity").fill("4")
commit("Post Goods Issue")
go("VF01")
commit()
shot("billing")
go("F-28")
scope.get_by_role("checkbox").last.check()
field("Amount · AED").fill("126")
commit()
go("FBL5N")
scope.get_by_label("Status").select_option("cleared")
expect(scope.get_by_text("RV",exact=True)).to_be_visible()
go("FB60")
field("Reference").fill("RENT-39")
field("Gross · AED").fill("1050")
field("Amount").fill("1000")
commit()
go("FB70")
field("Reference").fill("SERVICE-39")
field("Gross · AED").fill("1050")
field("Amount").fill("1000")
commit()
go("FB50")
button("Free practice").click()
button("Post").click()
expect(scope.get_by_text(re.compile("was posted in company"))).to_be_visible()
go("FS10N")
expect(button("Free practice")).to_have_attribute("aria-pressed","true")
expect(scope.get_by_role("table")).to_contain_text("5100000001")
scope.get_by_role("link",name="5100000001").click()
expect(field("Document Number")).to_have_value("5100000001")
go("F.01")
expect(scope.get_by_text("Balance difference · 0.00")).to_be_visible()
shot("statements")
page.reload(wait_until="domcontentloaded")
expect(scope.get_by_text("Balance difference · 0.00")).to_be_visible(timeout=30000)
for doc in ledger()["documents"]:
    assert sum(l["amountCents"]*(1 if l["dc"]=="D" else -1) for l in doc["lines"])==0
go("MIRO")
button("Guided").click()
expect(scope.get_by_text("Current ledger exercises · 4/4")).to_be_visible()
page.set_viewport_size({"width":390,"height":844})
page.evaluate("localStorage.setItem('accountech.lang','ar')")
page.context.add_cookies([{"name":"bmk_lang","value":"ar","url":base}])
field("Country pack").select_option("EG")
expect(scope.get_by_text("VAT 14%",exact=True)).to_be_visible(timeout=30000)
expect(scope.get_by_text("التحقق من فاتورة لوجستية",exact=False).first).to_be_visible()
assert page.evaluate("document.documentElement.scrollWidth<=window.innerWidth")
shot("mobile-eg")
assert not errors,errors
print("PASS 15 transactions, invalid MIRO, simulations, clearing, reload and balanced documents",flush=True)
browser.close()
pw.stop()

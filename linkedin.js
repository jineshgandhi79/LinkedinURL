import puppeteer from "puppeteer";

async function getLinkedin(email) {
  const browser = await puppeteer.launch({
    // executablePath:
    //   "C:\\Users\\jines\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: [
      "--no-default-browser-check",
      "--disable-features=ProtocolHandlerRegistration",
      "--no-default-browser-check",
      "--no-first-run",
      "--disable-features=IntentPicker",
      "--disable-popup-blocking",
    ],
  });
  const page = await browser.newPage();

  await page.evaluateOnNewDocument(() => {
    navigator.registerProtocolHandler = () => {
      console.log("Blocked protocol handler popup");
    };
  });

  await page.goto(
    "https://go.microsoft.com/fwlink/p/?linkid=2125442&clcid=0x409&culture=en-us&country=us"
  );

  // login username
  console.log('typing username...')
  await page.waitForSelector("#i0116", { visible: true });
  await page.click("#i0116");
  await page.type("#i0116", "abhishekpatil90@outlook.com");
  await page.click("#idSIButton9");

  // password
  console.log('typing password...')
  await page.waitForSelector("#passwordEntry", { visible: true });
  await page.click("#passwordEntry");
  await page.type("#passwordEntry", "Abhishek@123098");
  await page.click("button[type='submit']");

  // another feature while login
  console.log('managing cookies...')
  await page.waitForSelector("button[type='submit']:nth-of-type(2)", {
    visible: true,
  });
  await page.click("button[type='submit']:nth-of-type(2)");

  // main tasks after login
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      console.log(`Attempt ${attempt}... for new mail`);
      await page.waitForSelector(".splitPrimaryButton", { visible: true });
      await page.click(".splitPrimaryButton");
    } catch (error) {
      console.log(`Attempt ${attempt} failed:, error.message`);
    }
  }

  console.log('copying to clipboard')
  await page.evaluate(async (text) => {
    await navigator.clipboard.writeText(text);
  }, email);

  console.log('pasting in email')
  await page.waitForSelector('div[role="textbox"][contenteditable="true"]', {
    visible: true,
  });
  await page.click('div[role="textbox"][contenteditable="true"]');
  await page.keyboard.down("Control");
  await page.keyboard.press("V");
  await page.keyboard.up("Control");

  console.log('clicling mail');

  await page.waitForSelector(".lpcWrapper", {
    visible: true,
  });
  await page.click(".lpcWrapper", { clickCount: 2 });

  await page.waitForSelector("button[type='action']");
  const buttons = await page.$$("button[type='action']");
  await buttons[1].click();

  console.log("clicked mail");

  console.log('getting linkedinURL')
  await page.waitForSelector('[data-log-name="ViewProfileInLinkedIn"]');

  await page.evaluate(() => {
    window.__linkedInURL = null;
    const originalOpen = window.open;
    window.open = function (url, ...rest) {
      window.__linkedInURL = url;
      return null;
    };
  });
  await page.click('[data-log-name="ViewProfileInLinkedIn"]');
  const linkedInURL = await page.evaluate(() => window.__linkedInURL);

  browser.close();

  console.log('success')

  return linkedInURL.split("?")[0];

}

export default getLinkedin;
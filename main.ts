import { Builder, By} from "selenium-webdriver"
import chrome from "selenium-webdriver/chrome.js"
import assert from "node:assert/strict"

async function main(){

  const options = new chrome.Options()
  options.enableBidi()
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build()
  await driver.get("http://academic-slc.apps.binus.ac.id/login")
  driver.findElement(By.name("username")).sendKeys("SW25-2")
  driver.findElement(By.name("password")).sendKeys("tes")
  const button = driver.findElement(By.xpath('//button[@data-slot="button" and @type="submit"]'))
  button.click() 
  
  
}



main()

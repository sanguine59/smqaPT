import { Builder, By } from "selenium-webdriver"
import firefox from "selenium-webdriver/firefox.js"
import { Network } from "selenium-webdriver/bidi/network.js"
import assert from "assert"
async function getLoginStatus() : Promise<number>{
    const options = new firefox.Options()
    options.enableBidi()
    const driver = await new Builder().forBrowser("firefox").setFirefoxOptions(options).build()   
    const network = await Network(driver)
    driver.manage().setTimeouts({implicit: 2000, pageLoad: 15000})


    const loginResponse = new Promise<number>((resolve) => {
      network.responseCompleted((event) => {
        if(event.request.method === "POST" && event.request.url.includes("/prk/api/login")) {

          console.log(event.request.url)
          console.log("status: ", event.response?.status)
          console.log("_status: ", event.response?._status)
          
          const status = event.response?.status
          if(status !== undefined){
            resolve(status)
          }
        }
      })
    })

    try {
      await driver.get(
          "https://bluejack.binus.ac.id/prk/auth/login"
      )
    } catch (error: unknown) {
      if(error instanceof Error){
        if(error.name === "TimeoutError") {
          console.error(`test failed due to performance issue: ${error}`)
        } else {
          console.error(`test failed due to other issue: ${error}`)
        }
      }
    }
    

    await driver.findElement(By.name("username")).sendKeys("2802424105")    
    await driver.findElement(By.name("password")).sendKeys("eeee")  
    const button = await driver.findElement(By.xpath('//button[@type="submit"]'))


    await button.click()
    const code = await loginResponse
    driver.quit() 
    return code;
}


function assertSuccessLogin(code: number){
  assert.ok(code === 308, `expected successful (308), got code: ${code}`)
}

function assertFailedLogin(code: number){
  assert.ok(code === 401, `expected failure (401), got code: ${code}`) 
}

try {
  assertSuccessLogin(await getLoginStatus())
} catch (error) {
  console.error(error)
}

try {
  assertFailedLogin(await getLoginStatus())
} catch (error) {
  console.error(error)
}

// jalanin pake tsx main.ts
// this code of selenium test the login flow of BINUS bluejack website
// it have two assertion condition, asserting a successful and failing login
// successfull login would return a redirect 308 code, while failing would return error 401 code
// the provided credentials for the login is always faulty since it would require the my real password
// code would setup bidi options, launch firefox & configure the network options, sets up a network listener
// then opens https://bluejack.binus.ac.id/prk/auth/login, and awaits for loginResponse  
 
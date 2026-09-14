import { Builder, By } from "selenium-webdriver"
import firefox from "selenium-webdriver/firefox.js"
import { Network } from "selenium-webdriver/bidi/network.js"
import assert from "assert"
async function getLoginStatus() : Promise<number>{
    const options = new firefox.Options()
    options.enableBidi()
    const driver = await new Builder().forBrowser("firefox").setFirefoxOptions(options).build()   
    const network = await Network(driver)

    // await network.beforeRequestSent((e) => {
    //     const request = e.request
    //
    //     if (request.method === "POST" && request.url.includes("/login")) {
    //         console.log("POST:", request.url)
    //         console.log("id: ", request.request)
    //     }
    // })

    // await network.responseStarted((event) => {
    //     if (event.request.method === "POST" && event.request.url.includes("/login")) {
    //         count++
    //         console.log("CALLBACK: ", count) 
    //         console.log(event.request.url)
    //         console.log(event.request.id)
    //         console.log("status:", event.response?.status)
    //         console.log("_status:", event.response?._status)
    //         console.log(event.timestamp);
    //         // assert(event.response?.status === 302)
    //     }
    // })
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


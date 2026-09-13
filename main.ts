import { Builder, By } from "selenium-webdriver"
import chrome from "selenium-webdriver/chrome.js"
import { Network } from "selenium-webdriver/bidi/network.js"
import { parse } from "path"

async function main() {
    const options = new chrome.Options()
    options.enableBidi()   
    const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build()   
    const network = await Network(driver)

    await network.beforeRequestSent((e) => {
        const request = e.request

        if (request.method === "POST" && request.url.includes("/login")) {
            console.log("POST:", request.url)
            console.log("id: ", request.request)
        }
    }) 
    await driver.get(
        "http://academic-slc.apps.binus.ac.id/login"
    )  
    await driver.findElement(By.name("username")).sendKeys("SW25-2")    
    await driver.findElement(By.name("password")).sendKeys("wasd")  
    const button = await driver.findElement(By.xpath('//button[@data-slot="button" and @type="submit"]'))
    // await network.responseCompleted((event) => {
    // if (event.request.method === "POST" && event.request.url.includes("login")){
    //   // console.log(event.response)
    //   let response = JSON.stringify(event.response)
    //   response = response.replace(/^undefined\s*/, "")
    //   const parsed = JSON.parse(response)
    //   console.log(parsed)
    // }
    // })  
    let count = 0
    await network.responseCompleted((event) => {
        if (event.request.method === "POST" && event.request.url.includes("/login")) {
            count++
            console.log("CALLBACK: ", count)    
            console.log("status:", event.response?.status)
            console.log("_status:", event.response?._status)
        }
    })
    await button.click()


}

main()

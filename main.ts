import { Builder, By } from "selenium-webdriver"
import firefox from "selenium-webdriver/firefox.js"
import { Network } from "selenium-webdriver/bidi/network.js"
import assert from "assert"

async function main() {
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
    let count = 0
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
    let code;
    await network.responseCompleted((event) => {
        if (event.request.method === "POST" && event.request.url.includes("/prk/api/login")) {
            count++
            console.log("CALLBACK: ", count) 
            console.log(event.request.url)
            console.log(event.request.id)
            console.log("status:", event.response?.status)
            console.log("_status:", event.response?._status)
            console.log(event.timestamp)
            code = event.response?.status
            assert(code === 200)
        }
    })
    await driver.get(
        "https://bluejack.binus.ac.id/prk/auth/login"
    )

    await driver.findElement(By.name("username")).sendKeys("2802424105")    
    await driver.findElement(By.name("password")).sendKeys("eeee")  
    const button = await driver.findElement(By.xpath('//button[@type="submit"]'))


    await button.click()

}

main()

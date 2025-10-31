import {tool} from "langchain";
import * as z from "zod";

const getWeatherInputSchema = z.object({
    latitude: z.number().describe("Latitude of the location"),
    longitude: z.number().describe("Longitude of the location"),
})

const weatherApiJsonResponseSchema = z.object({
    latitude: z.number().describe("Latitude of the location"),
    longitude: z.number().describe("Longitude of the location"),
    current: z.object({
        temperature: z.number().describe("Temperature of the location in celcius"),
    })
})

type getWeatherInputType = z.infer<typeof getWeatherInputSchema>;

async function fetchWeather({latitude, longitude}: getWeatherInputType) {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature`)
    const json = await response.json();
    const jsonData = weatherApiJsonResponseSchema.parse(json);
    return jsonData.current.temperature;
}

const getWeatherForLocation = tool(
    async ({latitude, longitude}: z.infer<typeof getWeatherInputSchema>) => {
        console.log(`ChatGPT asked for weather of latitude: ${latitude}, longitude: ${longitude}`);
        return await fetchWeather({latitude, longitude})
    },
    {
        name: "getWeatherForLocation",
        description: "Get the weather of the city in celsius",
        schema: getWeatherInputSchema,
        responseFormat: "json"
    }
);

export default getWeatherForLocation;
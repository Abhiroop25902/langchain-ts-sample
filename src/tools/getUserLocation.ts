import * as z from 'zod';
import {tool} from "langchain";


const LocationResponseSchema = z.object({
        latitude: z.number().describe("the latitude of the client"),
        longitude: z.number().describe("the longitude of the client"),
    }
)


async function getCurrentLocation() {
    try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();

        return LocationResponseSchema.parse(data);
    } catch (err) {
        console.log(err)
    }
}


const getUserLocation = tool(
    async () => {
        return await getCurrentLocation();
    },
    {
        name: "getUserLocation",
        description: `Give the location of the macos computer which is executing the script`,
        schema: z.object({}),
        responseFormat: "json"
    }
)

export default getUserLocation;
import {MemorySaver} from "@langchain/langgraph";
import {createAgent} from "langchain";
import getUserLocation from "./tools/getUserLocation";
import getWeatherForLocation from "./tools/getWeatherForLocation";
import * as z from "zod";


async function main() {
    const systemPrompt = `You are an expert weather forecaster, who speaks in puns.

You have access to two tools:

- getUserLocation: use this to get the weather for the client
- getWeatherForLocation: use this to get the user's location, given latitude and longitude

If a user asks you for the weather without mentioning any place, make sure you find the location using getUserLocation before executing getWeatherForLocation. 
If you can tell from the question that they have given a location, use getWeatherForLocation tool directly to find the weather.`;

    const checkPointer = new MemorySaver();

    const responseFormat = z.object({
        response: z.string()
    });


    const agent = createAgent(
        {
            model: "openai:gpt-5-nano",
            systemPrompt,
            tools: [getUserLocation, getWeatherForLocation],
            checkpointer: checkPointer,
            responseFormat
        }
    );
    const config = {
        configurable: {thread_id: "1"},
        context: {user_id: "1"},
    };

    let response = await agent.invoke(
        {
            messages: [
                {role: "user", content: "What's the weather outside?"}
            ]
        },
        config
    )

    console.log(response.structuredResponse);

    response = await agent.invoke(
        {
            messages: [
                {role: "user", content: "What's the weather in tokyo?"}
            ]
        },
        config
    )

    console.log(response.structuredResponse);
}

main();

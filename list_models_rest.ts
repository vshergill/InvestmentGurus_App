
import 'dotenv/config';
import * as fs from 'fs';

// Clear file
fs.writeFileSync('model_list.txt', 'START\n');

(async () => {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log("Fetching models...");
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await response.json();
        
        if (data.models) {
             const names = data.models.map((m: any) => m.name.replace('models/', ''));
             fs.appendFileSync('model_list.txt', JSON.stringify(names, null, 2));
             console.log("Models found:", names.length);
             console.log(names.slice(0, 5));
        } else {
            console.log("No models returned", data);
            fs.appendFileSync('model_list.txt', JSON.stringify(data, null, 2));
        }

    } catch (e: any) {
        console.error(e);
        fs.appendFileSync('model_list.txt', "Error: " + e.message);
    }
})();

import "dotenv/config";
import { z } from "zod";

const UserZchema = z.object({
    name: z.string(),
    email: z.email(),
    age: z.number().gt(0).optional()
})

// type User = z.infer<typeof UserZchema>

export default async function main() {
    const user = {
        name: "Daniel Campaz",
        email: "email@email.com"
    }

    const userPasrse = UserZchema.safeParse(user)
    if (userPasrse.success) {
        console.log(userPasrse.data)
    } else {
        console.log(userPasrse.error)
    }
}
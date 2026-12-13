import z from "zod"


const schema = z.object({
  name:z.string({required_error:"Name is required"}).trim().min(1, "Name is required"),
  profile :z.string().optional(),
  status:z.enum(["active", "blocked"]).default("active") ,
  email: z.string({required_error: "A valid email is required"}).email("A valid email is required"),
  password: z.string({required_error: "Password is required"}).min(1, "Password is required"),
})


const create = z.object({
  body:schema
})
// const update = z.object({
//     body:schema.partial()
// })

const userValidationSchema = {
    create
}

export default userValidationSchema
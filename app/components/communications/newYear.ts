export const newYearTitle = "Exciting News for 2027 – Discover the New Fountain Prep!";
export const newYearLinks = [
  {title:"Fountain Kids", description:"Voice-guided reading, phonics and maths for ages 3–7.", href:"/global?learn=kids"},
  {title:"Language Academy", description:"Explore Spanish, Mandarin and other languages at your own pace.", href:"/global?learn=language"},
  {title:"Job Interview Preparation", description:"Practise role-specific questions and receive AI feedback.", href:"/global?learn=professional"},
] as const;
export const newYearMessage = `Happy New Year! 🎉

We are excited to begin 2027 with new learning opportunities for you and your family.

Fountain Prep is now more than live tutoring. We have expanded our services to support learning, personal development and career growth.

${newYearLinks.map(x=>x.title+" — "+x.description+"\nhttps://www.fountainprep.com"+x.href).join("\n\n")}

You can also explore Exam Preparation, Financial Literacy and Academic Support.

You can start learning for free. Simply sign in with your existing Fountain Prep account and explore the new self-paced learning experiences. Additional credits and live tutoring are purchased separately. Some pronunciation recordings are still being prepared.

Let's make 2027 a year of learning, confidence and new possibilities for you and your family.`;

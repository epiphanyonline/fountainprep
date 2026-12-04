import { contextKey, type LearningContext } from "./learningContext";
import { TUTOR_TRACKS, type TutorQuestion } from "./pilotEngine";

/** Original, low-stakes preview questions. Not secure exams or validated proficiency tests. */
const finance: TutorQuestion[] = [
  {id:"fl-1",prompt:"A fictional learner saves £20 each month for six months. Ignoring interest, how much have they saved?",options:[{id:"a",text:"£100"},{id:"b",text:"£120"},{id:"c",text:"£140"}],correctId:"b",explanation:"Multiply £20 by six months to get £120."},
  {id:"fl-2",prompt:"What does diversification mean?",options:[{id:"a",text:"Putting all money in one investment"},{id:"b",text:"Guaranteeing a profit"},{id:"c",text:"Spreading exposure across different investments"}],correctId:"c",explanation:"Diversification spreads exposure and may reduce concentration risk, but cannot guarantee profits."},
  {id:"fl-3",prompt:"If prices rise while your income stays the same, what generally happens to your purchasing power?",options:[{id:"a",text:"It falls"},{id:"b",text:"It rises"},{id:"c",text:"It always stays the same"}],correctId:"a",explanation:"The same income buys fewer goods and services when their prices rise."},
];
const spanish: TutorQuestion[] = [
  {id:"es-1",prompt:"Which expression means hello in Spanish?",options:[{id:"a",text:"Gracias"},{id:"b",text:"Hola"},{id:"c",text:"Adiós"}],correctId:"b",explanation:"Hola is a common greeting meaning hello."},
  {id:"es-2",prompt:"What does gracias mean?",options:[{id:"a",text:"Thank you"},{id:"b",text:"Good night"},{id:"c",text:"Please"}],correctId:"a",explanation:"Gracias means thank you."},
  {id:"es-3",prompt:"Which expression means good morning?",options:[{id:"a",text:"Buenas noches"},{id:"b",text:"Hasta luego"},{id:"c",text:"Buenos días"}],correctId:"c",explanation:"Buenos días is a common morning greeting."},
];
// Introductory vocabulary samples; native-speaker review required before public release.
const languageSamples: Record<string,TutorQuestion[]> = {
  "yoruba": [
    {
      "id": "yoruba-foundation-1",
      "prompt": "What does “Ẹ káàárọ̀” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Good night"
        },
        {
          "id": "b",
          "text": "Good morning"
        },
        {
          "id": "c",
          "text": "Thank you"
        }
      ],
      "correctId": "b",
      "explanation": "“Ẹ káàárọ̀” is commonly used for: good morning."
    },
    {
      "id": "yoruba-foundation-2",
      "prompt": "What does “Ẹ ṣé” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Thank you"
        },
        {
          "id": "b",
          "text": "Goodbye"
        },
        {
          "id": "c",
          "text": "Please"
        }
      ],
      "correctId": "a",
      "explanation": "“Ẹ ṣé” is commonly used for: thank you."
    }
  ],
  "igbo": [
    {
      "id": "igbo-foundation-1",
      "prompt": "What does “Ụtụtụ ọma” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Good night"
        },
        {
          "id": "b",
          "text": "Good morning"
        },
        {
          "id": "c",
          "text": "Thank you"
        }
      ],
      "correctId": "b",
      "explanation": "“Ụtụtụ ọma” is commonly used for: good morning."
    },
    {
      "id": "igbo-foundation-2",
      "prompt": "What does “Daalụ” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Thank you"
        },
        {
          "id": "b",
          "text": "Goodbye"
        },
        {
          "id": "c",
          "text": "Good morning"
        }
      ],
      "correctId": "a",
      "explanation": "“Daalụ” is commonly used for: thank you."
    }
  ],
  "hausa": [
    {
      "id": "hausa-foundation-1",
      "prompt": "What does “Ina kwana?” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Goodbye"
        },
        {
          "id": "b",
          "text": "Morning greeting"
        },
        {
          "id": "c",
          "text": "Thank you"
        }
      ],
      "correctId": "b",
      "explanation": "“Ina kwana?” is commonly used for: morning greeting."
    },
    {
      "id": "hausa-foundation-2",
      "prompt": "What does “Na gode” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Thank you"
        },
        {
          "id": "b",
          "text": "Good night"
        },
        {
          "id": "c",
          "text": "Good morning"
        }
      ],
      "correctId": "a",
      "explanation": "“Na gode” is commonly used for: thank you."
    }
  ],
  "mandarin": [
    {
      "id": "mandarin-foundation-1",
      "prompt": "What does “你好 (nǐ hǎo)” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Goodbye"
        },
        {
          "id": "b",
          "text": "Hello"
        },
        {
          "id": "c",
          "text": "Thank you"
        }
      ],
      "correctId": "b",
      "explanation": "“你好 (nǐ hǎo)” is commonly used for: hello."
    },
    {
      "id": "mandarin-foundation-2",
      "prompt": "What does “谢谢 (xièxie)” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Thank you"
        },
        {
          "id": "b",
          "text": "Hello"
        },
        {
          "id": "c",
          "text": "Good morning"
        }
      ],
      "correctId": "a",
      "explanation": "“谢谢 (xièxie)” is commonly used for: thank you."
    }
  ],
  "french": [
    {
      "id": "french-foundation-1",
      "prompt": "What does “Bonjour” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Good night"
        },
        {
          "id": "b",
          "text": "Hello"
        },
        {
          "id": "c",
          "text": "Thank you"
        }
      ],
      "correctId": "b",
      "explanation": "“Bonjour” is commonly used for: hello."
    },
    {
      "id": "french-foundation-2",
      "prompt": "What does “Merci” mean, or how is it commonly used?",
      "options": [
        {
          "id": "a",
          "text": "Thank you"
        },
        {
          "id": "b",
          "text": "Goodbye"
        },
        {
          "id": "c",
          "text": "Good morning"
        }
      ],
      "correctId": "a",
      "explanation": "“Merci” is commonly used for: thank you."
    }
  ]
};
const professionalSamples: TutorQuestion[] = [
  {
    "id": "pro-finance",
    "prompt": "Actual expenditure is £12,500 against a £10,000 budget. What is the variance?",
    "options": [
      {
        "id": "a",
        "text": "£2,500 adverse"
      },
      {
        "id": "b",
        "text": "£2,500 favourable"
      },
      {
        "id": "c",
        "text": "£12,500 adverse"
      }
    ],
    "correctId": "a",
    "explanation": "Actual expenditure exceeds budget by £2,500."
  },
  {
    "id": "pro-data",
    "prompt": "What should you do before deleting duplicate order IDs?",
    "options": [
      {
        "id": "a",
        "text": "Delete every repeated row"
      },
      {
        "id": "b",
        "text": "Investigate the intended unique key and source records"
      },
      {
        "id": "c",
        "text": "Ignore all duplicates"
      }
    ],
    "correctId": "b",
    "explanation": "Repeated keys may reflect valid line items or data errors."
  },
  {
    "id": "pro-compliance",
    "prompt": "A customer has incomplete verification documents. What is appropriate?",
    "options": [
      {
        "id": "a",
        "text": "Invent missing information"
      },
      {
        "id": "b",
        "text": "Bypass verification"
      },
      {
        "id": "c",
        "text": "Follow approved verification and escalation procedures"
      }
    ],
    "correctId": "c",
    "explanation": "Follow applicable procedures and document missing evidence."
  },
  {
    "id": "pro-marketing",
    "prompt": "50 clicks from 1,000 impressions gives what CTR?",
    "options": [
      {
        "id": "a",
        "text": "5%"
      },
      {
        "id": "b",
        "text": "50%"
      },
      {
        "id": "c",
        "text": "0.5%"
      }
    ],
    "correctId": "a",
    "explanation": "50 divided by 1,000 multiplied by 100 equals 5%."
  },
  {
    "id": "pro-project",
    "prompt": "A milestone is delayed. What should the coordinator do first?",
    "options": [
      {
        "id": "a",
        "text": "Hide the delay"
      },
      {
        "id": "b",
        "text": "Investigate dependencies and blockers"
      },
      {
        "id": "c",
        "text": "Promise the original date regardless"
      }
    ],
    "correctId": "b",
    "explanation": "Understanding dependencies supports a realistic recovery plan."
  },
  {
    "id": "pro-business",
    "prompt": "Which acceptance criterion is testable?",
    "options": [
      {
        "id": "a",
        "text": "Make reporting better"
      },
      {
        "id": "b",
        "text": "Make users happy"
      },
      {
        "id": "c",
        "text": "Export includes the selected date range and reconciled totals"
      }
    ],
    "correctId": "c",
    "explanation": "Specific observable outcomes can be tested."
  },
  {
    "id": "pro-service",
    "prompt": "A customer disputes a bill. What is the best initial response?",
    "options": [
      {
        "id": "a",
        "text": "Listen and verify the facts using approved processes"
      },
      {
        "id": "b",
        "text": "Promise a refund immediately"
      },
      {
        "id": "c",
        "text": "Dismiss the complaint"
      }
    ],
    "correctId": "a",
    "explanation": "Verification and listening support fair resolution."
  },
  {
    "id": "pro-ai",
    "prompt": "A generated report contains an unsupported citation. What should you do?",
    "options": [
      {
        "id": "a",
        "text": "Publish immediately"
      },
      {
        "id": "b",
        "text": "Verify the source and remove unsupported claims"
      },
      {
        "id": "c",
        "text": "Invent a replacement citation"
      }
    ],
    "correctId": "b",
    "explanation": "AI outputs need evidence-based verification."
  },
  {
    "id": "pro-software",
    "prompt": "A release causes login failures. What is a safe response?",
    "options": [
      {
        "id": "a",
        "text": "Edit production blindly"
      },
      {
        "id": "b",
        "text": "Ignore the failure"
      },
      {
        "id": "c",
        "text": "Reproduce safely, investigate and test a fix"
      }
    ],
    "correctId": "c",
    "explanation": "Controlled investigation and testing reduce further harm."
  },
  {
    "id": "pro-admin",
    "prompt": "Three urgent tasks have conflicting deadlines. What should you do?",
    "options": [
      {
        "id": "a",
        "text": "Assess impact and deadlines and agree priorities"
      },
      {
        "id": "b",
        "text": "Choose randomly"
      },
      {
        "id": "c",
        "text": "Ignore all three"
      }
    ],
    "correctId": "a",
    "explanation": "Agreed priorities support reliable delivery."
  }
];
export function assessmentQuestions(context:LearningContext): readonly TutorQuestion[] {
  if(context.kind==="exam"){
    const track=TUTOR_TRACKS[context.track];
    return [track.diagnostic,track.practice,track.retry];
  }
  if(context.kind==="language") return context.language==="spanish"?spanish:languageSamples[context.language]??[];
  if((context.kind==="general" || context.kind==="homework") && context.subject==="financial-literacy") return finance;
  if((context.kind==="general" || context.kind==="homework") && context.subject==="professional-education") return professionalSamples;
  return [];
}
export type AssessmentEvidence = { context:string; questionId:string; correct:boolean };
export function gradePractice(context:LearningContext, questionId:string, choiceId:string): { evidence:AssessmentEvidence; explanation:string } | null {
  const question=assessmentQuestions(context).find(q=>q.id===questionId);
  if(!question || !question.options.some(o=>o.id===choiceId)) return null;
  return {evidence:{context:contextKey(context),questionId,correct:choiceId===question.correctId},explanation:question.explanation};
}
/** Keep first attempts only; retries cannot inflate the evidence count. */
export function addEvidence(entries:readonly AssessmentEvidence[], evidence:AssessmentEvidence):AssessmentEvidence[] {
  if(entries.some(e=>e.context===evidence.context && e.questionId===evidence.questionId)) return [...entries];
  return [...entries,evidence];
}
export function assessmentSummary(context:LearningContext, entries:readonly AssessmentEvidence[]) {
  const questions=assessmentQuestions(context), key=contextKey(context);
  const attempts=questions.flatMap(q=>entries.find(e=>e.context===key && e.questionId===q.id)??[]);
  const correct=attempts.filter(e=>e.correct).length;
  return {available:questions.length,attempted:attempts.length,correct,needsReview:attempts.length-correct};
}

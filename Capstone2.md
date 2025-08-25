# **Capstone 2 - Documentation**[^1]

### Group SD03[^2]
> Sunera
Sasiru
Jathusan
Senuri
Umaganesh

---
## Frontend
React and Vite,jwt,bcrypt is used for the frontend part of Product 
### Component - Authentication (Teacher,Student)
- ✅ 

### Component Personalised Questions (Student)
- ✅ 

### Component Enrollment (Teacher, Student)
- ✅ 

### Component Questions (Teacher)
- ✅ 

### Component - Quiz  (Student)
 
- ✅ Get questions from Enrolled Course 
> Filter questions using (Lesson ID , Course ID).

- ✅ Display Timer 
>Display According to Number of Questions .
Start Timer after getting questions from backend.
Start Submit Process if timer hits zero.


- ✅ Next Button ,Previous Button
> Save  Answers to Array When Pressing even if answer is not selected.

- ✅Submit Button 
> Save the responses in object and send to backend for marking.

- ✅Results
> Get Marked results from backend and display Score.


[^1]:Done using [Markdown Editor]("https://dillinger.io")

[^2]: > Sunera
Sasiru
Jathusan
Senuri
Umaganesh



--- 
## Backend
>Node.js,
Nodemon,
mongoose,
cors,
chart2,
mongodb is utilised for the backend part of the product 

### *Models*
 **Model** : Attempt
 ```
 const attemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, required: true },
  courseId:{type:mongoose.Schema.Types.ObjectId,ref :"Course",req:true},
  responses: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      answer: {Type:String},
      
    }
  ],
  result:[{
    canswer:{type:String},
    correct:{type:Boolean}
  }
  ],
  score: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
 ```
 
 > User who attempted the quiz
 Which coursethe quiz was created from 
 Array of questions the user attempted and the response
 Array of results showing correct answer and mark
 The score 
 Created Date

 **Model** : Quiz 
  ``` 
  const quizSchema = new mongoose.Schema({
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    createdAt: { type: Date, default: Date.now },
    timer: { type: Number, default: 60 }, // Timer in seconds
});
  ```
  > Array of generated  questions for the user
- ✅  Gets the questions of that has the subject id as the provided courseID
### *Routes*
### Route - Auth

### Routes - Quiz Router, Attempt Router
 **Route** : post : /quiz/generate/course/:id
- ✅  Gets the questions of that has the subject id as the provided courseID

 **Route** : post : /quiz/generate/lesson/:id
- ✅  Gets the questions of that has the subtopic as the provided lessonid

 **Route** : post : /attempt
- ✅  Gets response of student from the front end and marks the questions and send the score back to the user


## License

MIT

**Free Software, Nice!**

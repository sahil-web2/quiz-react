import { useState , useEffect } from "react"
import { decode } from "he"
import { clsx } from 'clsx'

export default function Main(){
    const [isStarted , setIsStarted] = useState(false)
    const [isSubmitted , setIsSubmitted] = useState(false)
    const [questionArr , setQuestionArr] = useState([])
    const [score , setScore] = useState(0)
    const [countDown , setCountDown] = useState(0)
    const [userAnswer , setUserAnswer] = useState([])
    const [error , setError] = useState("")
    const [gameCount , setGameCount] = useState(0)
    const [isLoading , setIsLoading] = useState(true)


    function startQuiz(){
        setIsStarted(prevGetStarted => !prevGetStarted)
    }

    function newGame(){
        setScore(0)
        setUserAnswer([])
        setIsSubmitted(false)
        setQuestionArr([])
        setGameCount(prevgameCount => prevgameCount + 1)
        setIsLoading(true)
    }

    function shuffleArray(arr){
        const copy = [...arr]
        for(let i = copy.length-1 ; i > 0 ; i-- ){
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i] , copy[j]] = [copy[j] , copy[i]]
        }
        return copy
    }

    useEffect(() =>{
        const controller = new AbortController()
        const signal = controller.signal

        fetch("https://opentdb.com/api.php?amount=5" , {signal})
        .then(res => {
                if(!res.ok){
                    throw new Error(`HTTP ${res.status}`)
                }
               return res.json()})
        .then(data => {
            const formatted = data.results.map(q => ({
                ...q,
                options: shuffleArray([q.correct_answer , ...q.incorrect_answers])
            }));
            setQuestionArr(formatted)
            setIsLoading(previsLoading => !previsLoading)
        })
        .catch(err => {
        if (err.name === "AbortError") return 
        if(err.message === "HTTP 429"){
            setError(err.message)
            setCountDown(10)
        }else{
         console.error("Failed to fetch questions:", err)
        }
    })
        return () => controller.abort()
    },[gameCount])

    useEffect(() => {
        if (countDown <= 0) return
        const timer = setInterval(() => {
                setCountDown(prev => prev - 1)
        },1000)

        return () => clearInterval(timer)
    },[countDown])

    const displayQuestion = questionArr.map((question,index) => {
        return <div key={index} className="question-container">
            <p className="question">{decode(question.question)}</p>
            <div className="option-wrapper">
            {question.options.map((option,optIndex) => {
                const isSelected = userAnswer[index] === option
                const isCorrect = option === question.correct_answer
                const isWrong = isSubmitted && isSelected && !isCorrect
                const submittedCorrect = isSubmitted && isCorrect
                const className = clsx({
                    wrong : isWrong,
                    correct : submittedCorrect
                })
                return <label key = {optIndex} className = {className}>
                    <input 
                            type="radio"
                            value={option}
                            name={`question-${index}`}
                            required
                        /> 
                        {decode(option)} 
                </label> 
            })}
            </div>
            {index < questionArr.length-1 && <hr/>}
        </div>
})    

    function submitAnswer(formdata){
        const answer = questionArr.map((_,index) => {
            return formdata.get(`question-${index}`)
        })
        setIsSubmitted(prev => !prev)
        setUserAnswer(answer)
        checkAnswer(answer)
    }

    function checkAnswer(answer){
        let totalScore = 0
        for(let i =0 ; i < questionArr.length; i++){
            if(answer[i] === questionArr[i].correct_answer){
                totalScore += 1
            }
        }
        return setScore(totalScore)
    }

    if (error === "HTTP 429") {
  return (
    <div className="error-wrapper">
      <h2>
        {countDown > 0
          ? `Please wait ${countDown} seconds before refreshing`
          : "You can refresh the page now"}
      </h2>
      <button
        disabled={countDown > 0}
        onClick={() => window.location.reload()}
      >
        Refresh Page
      </button>
    </div>
  )
}

    return <main className="content"> 

            { !isStarted ? (<>
                <h1>Quizzical</h1>
                <p>Think you know it all? Prove it.</p>
                <button onClick={startQuiz}>Start Quiz</button>
                </>
            ) : isLoading ? (
                <h1>Loading question.....</h1>
            ) : (<>
                    <form action={submitAnswer}>
                        {displayQuestion}
                        {!isSubmitted && <button className="submit-btn" >Submit Answers</button>}
                    </form>
                    <div className="new-game-wrapper">
                        {isSubmitted && <p>You scored <span className={score <= 2 ? "bad-score" : "good-score"}>{score}</span>/5 correct answer</p>}
                        {isSubmitted && <button onClick={newGame}>Play Again</button>}
                    </div>
                    <div className="sr-only" aria-live="polite" aria-automatic="true">
                        {isSubmitted ? `Quiz completed! You scored ${score} out of 5` :""}
                    </div>
                </>
            )
                
            }
              
        </main>
}







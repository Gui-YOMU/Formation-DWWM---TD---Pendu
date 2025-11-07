let alphabetContainer = document.querySelector("footer")
let startButton = document.querySelector("#start")
let header = document.querySelector("header")
let rulesSection = document.querySelector("#rules")
let gameScreen = document.querySelector("#gameScreen")
let userInterface = document.querySelector("#userInterface")
let wordDisplay = document.querySelector("#wordDisplay")
let hangmanDisplay = document.querySelector("#hangmanDisplay")
let hangmanImage = document.querySelector("#hangman")
let letterChoice = document.querySelector("#letterChoice")
let invalidScreen = document.querySelector("#invalid")
let endScreen = document.querySelector("#endScreen")
let comment = document.querySelector("#comment")
let restartButton = document.querySelector("#restart")
let stopButton = document.querySelector("#stop")

let alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
let targetWord = "cæcum"
let index = -1
let triedLetter = 0
let choiceCount = 0
let errorCount = 0
let goodCount = 0
let tryArray = []

async function generateWord() {
    let response = await fetch("https://trouve-mot.fr/api/random")
    let chosenWord = await response.json()
    targetWord = (chosenWord[0].name).replace("æ", "ae")
    targetWord = targetWord.replace("œ", "oe")
    targetWord = (strNoAccent(targetWord)).toUpperCase()
    hideWord(targetWord)
}

function strNoAccent(a) {
    return a.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

startButton.addEventListener("click", () => {
    rulesSection.style.display = "none"
    gameScreen.style.display = "flex"
    alphabetContainer.style.display = "grid"
    alphabetDisplay()
    generateWord()
})

addEventListener("keydown", (e) => {
    letterChoice.focus()
})

letterChoice.addEventListener("keyup", (e) => {
    letterChoice.textContent = e.key
    console.log(letterChoice.textContent);

    choiceSubmit()
})

function choiceSubmit() {
    if (letterChoice.textContent.toUpperCase() != letterChoice.textContent.toLowerCase()) {
        letterChoice.textContent = letterChoice.textContent.toUpperCase()
        if (letterChoice.textContent == "È" || letterChoice.textContent == "À" || letterChoice.textContent == "Ù" || letterChoice.textContent == "Ç" || letterChoice.textContent == "Dead" || letterChoice.textContent == "É") {
            letterChoice.textContent = ""
            invalidScreen.show()
            setTimeout(() => {
                invalidScreen.close()
            }, 2000)
        } else {
            choiceCount++
            usedLetter(letterChoice.textContent)
        }
    } else {
        letterChoice.textContent = ""
        invalidScreen.show()
        setTimeout(() => {
            invalidScreen.close()
        }, 2000)
    }
}

function hideWord(word) {
    console.log(targetWord);

    let underscore = 0
    for (let i = 0; i < word.length; i++) {
        underscore = document.createElement("p")
        if (word[i] == "'" || word[i] == "-") {
            underscore.textContent = word[i]
            wordDisplay.appendChild(underscore)
        } else {
            underscore.textContent = "_"
            wordDisplay.appendChild(underscore)
            goodCount++
        }
    }
}

function alphabetDisplay() {
    let letter
    for (let i = 0; i < alphabet.length; i++) {
        letter = document.createElement("button")
        letter.textContent = alphabet[i]
        letter.addEventListener("click", (e) => {
            e.preventDefault()
            letterChoice.textContent = alphabet[i]
            choiceSubmit()
        }, { once: true })
        alphabetContainer.appendChild(letter)
    }
}

function usedLetter(letter) {
    if (tryArray.length == 0) {
        tryArray.push(letter)
        choiceResult(letter)
    } else {
        for (let i = 0; i < tryArray.length; i++) {
            if (letter == tryArray[i]) {
                break
            } else {
                tryArray.push(letter)
                choiceResult(letter)
                break
            }
        }
    }
    letterChoice.value = ""
}

function choiceResult(letter) {
    index = -1
    for (let i = 0; i < targetWord.length; i++) {
        if (letter == targetWord[i]) {
            index = i
            goodChoice(letter)
        }
    }
    if (index == -1) {
        badChoice(letter)
    }
}

function goodChoice(letter) {
    goodCount--
    let answerLetter = 0
    answerLetter = document.querySelector(`#wordDisplay p:nth-child(${index + 1})`)
    answerLetter.textContent = letter
    for (let i = 0; i < alphabet.length; i++) {
        if (letter == alphabet[i]) {
            triedLetter = document.querySelector(`footer button:nth-child(${i + 1})`)
            triedLetter.setAttribute("class", "goodLetter")
        }
    }
    if (goodCount == 0) {
        endGoodGame()
    }
}

function badChoice(letter) {
    errorCount++
    hangmanImage.setAttribute("src", `./assets/images/hangman${errorCount}.png`)
    for (let i = 0; i < alphabet.length; i++) {
        if (letter == alphabet[i]) {
            triedLetter = document.querySelector(`footer button:nth-child(${i + 1})`)
            triedLetter.setAttribute("class", "badLetter")
        }
    }
    if (errorCount == 10) {
        endBadGame()
    }
}

function endBadGame() {
    comment.textContent = `Vous n'avez pas trouvé le mot ${targetWord}. Vous avez perdu.`
    endScreen.setAttribute("class", "badEnd")
    endScreen.showModal()
}

function endGoodGame() {
    comment.textContent = `Vous avez trouvé le mot ${targetWord} en ${choiceCount} coups. Félicitations !`
    endScreen.setAttribute("class", "goodEnd")
    endScreen.showModal()
}

stopButton.addEventListener("click", stopGame)
restartButton.addEventListener("click", restartGame)

function stopGame() {
    endScreen.close()
    window.location.reload()
}

function restartGame() {
    tryArray = []
    triedLetter = 0
    choiceCount = 0
    errorCount = 0
    goodCount = 0
    endScreen.close()
    wordDisplay.replaceChildren()
    hangmanImage.setAttribute("src", `./assets/images/hangman${errorCount}.png`)
    alphabetContainer.replaceChildren()
    alphabetDisplay()
    generateWord()
}
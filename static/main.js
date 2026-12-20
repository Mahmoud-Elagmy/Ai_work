gsap.registerPlugin(ScrollTrigger);

let startBtn = document.querySelector(".start");
startBtn.addEventListener("click", () => {
    window.scrollTo(0, 500);
});

gsap.from(".landing .content > *", {
    y: 30,
    opacity: 0,
    duration: 0.7,
    stagger: 0.15,
    ease: "power2.out"
});


gsap.fromTo(
    startBtn,
    {
        x: -40,
        backgroundColor: "rgba(0, 0, 0, 0)",
        autoAlpha: 0,
    },
    {
        x: 0,
        backgroundColor: "#1e3a8a",
        autoAlpha: 1,
        duration: 0.8,
        ease: "power2.out",
    }
);

gsap.fromTo(
    ".start i",
    {
        y: -3
    },
    {
        y: 4,
        duration: 0.6,
        ease: "power1.inOut",
        repeat: -1,
        yoyo: true
    }
);

gsap.from(".landing img", {
    x: 40,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
});


let intialTiles = document.querySelectorAll(".left .tile-input");
let goalTiles = document.querySelectorAll(".right .tile-input");

let progress = document.querySelectorAll(".progress");

let icons = document.querySelectorAll(".check span i");

function updateProgressBar(el, cnt) {
    el.setAttribute("data-value", cnt);
    el.style.setProperty("--Pwidth", `${(cnt / 9) * 100}%`);
}

function checktiles(list) {
    if (!list || list.length !== 9) {
        return false;
    }
    // A valid 8-puzzle board contains each value from 0 through 99 exactly once.
    return list.every((value) => /^(?:0|[1-9]|[1-9][0-9])$/.test(value));
}


function checkelements(l1, l2) {
    if (l1.length !== 9 || l2.length !== 9) return false;
    let lis1 = [...l1].sort((a, b) => a - b);
    let lis2 = [...l2].sort((a, b) => a - b);
    return lis1.every((value, index) => value === lis2[index]);
}

function updateAllIcons() {
    let initialValid = checktiles(intailvals);
    let goalValid = checktiles(goalvals);
    let elementsMatch = checkelements(intailvals, goalvals);

    let isFullyValid = initialValid && goalValid && elementsMatch;

    icons[0].style.color = isFullyValid ? "green" : (initialValid ? "green" : "grey");
    icons[1].style.color = isFullyValid ? "green" : "grey";

    solve.disabled = !isFullyValid;
}


let intailvals = new Array(9).fill("");
let goalvals = new Array(9).fill("");

let clear = document.querySelectorAll(".clear");
clear.forEach((btn) => {
    btn.addEventListener("click", () => {
        if (btn.classList.contains("left")) {
            for (let i = 0; i < intialTiles.length; i++) {
                intialTiles[i].value = "";
                intailvals[i] = "";
            }
            localStorage.removeItem("intial");
            updateProgressBar(progress[0], 0);
        } else {
            for (let i = 0; i < goalTiles.length; i++) {
                goalTiles[i].value = "";
                goalvals[i] = "";
            }
            localStorage.removeItem("goal");
            updateProgressBar(progress[1], 0);
        }
        updateAllIcons();
    })
});

function inputTiles(list, state, valsArray) {
    let st = localStorage.getItem(state);
    if (st) {
        let arr = JSON.parse(st);
        list.forEach((tile, i) => {
            tile.value = arr[i] || "";
            valsArray[i] = arr[i] || "";
        });
        let cnt = valsArray.filter((val) => val !== null && val !== undefined && val !== "").length;
        updateProgressBar(state === "intial" ? progress[0] : progress[1], cnt);
    }

    list.forEach((tile, idx) => {
        tile.addEventListener("input", () => {
            valsArray[idx] = tile.value.trim();
            let cnt = valsArray.filter((val) => val !== undefined && val !== "" && val !== null).length;
            updateProgressBar(state === "intial" ? progress[0] : progress[1], cnt);

            if (cnt === 9 && valsArray.includes('0')) {
                localStorage.setItem(state, JSON.stringify(valsArray));
            }
            updateAllIcons();
        });

        tile.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                if (tile.nextElementSibling) {
                    tile.nextElementSibling.focus();
                } else {
                    tile.blur();
                }
            } else if (e.key === "Backspace") {
                if (tile.value === "") {
                    valsArray[idx] = "";
                    let cnt = valsArray.filter((val) => val !== undefined && val !== "" && val !== null).length;
                    updateProgressBar(state === "intial" ? progress[0] : progress[1], cnt);
                    if (tile.previousElementSibling) {
                        tile.previousElementSibling.focus();
                    }
                    updateAllIcons();
                }
            }
        });
    });
}

inputTiles(intialTiles, "intial", intailvals);
inputTiles(goalTiles, "goal", goalvals);

let solve = document.querySelector(".solve");

updateAllIcons();

let list = document.querySelectorAll(".search ul li");
list.forEach((li) => {
    li.addEventListener("click", () => {
        list.forEach((li) => {
            li.classList.remove("active");
        })
        li.classList.add("active");
    })
})

let limit = document.querySelector(".limit");
let plus = document.querySelector(".plus");
let minus = document.querySelector(".minus");
let limitIn = document.querySelector(".limit input");

plus.addEventListener("click", () => {
    if (limitIn.value < 25) {
        limitIn.value = parseInt(limitIn.value) + 1;
    }
})
minus.addEventListener("click", () => {
    if (limitIn.value > 0) {
        limitIn.value = parseInt(limitIn.value) - 1;
    }
})

let lis = document.querySelectorAll(".search ul li");

lis.forEach((li) => {
    li.addEventListener("click", () => {
        if (li.innerText === "DLS") {
            limit.classList.remove("hidden");
        }
        else {
            limit.classList.add("hidden");
        }
    })
})


let allSteps;
let allTimes;
let directions;
let tree;
let nodes;

async function sendData(choice, depthLimit) {
    try {
        const response = await fetch('/solve', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                intial: intailvals,
                goal: goalvals,
                choice: choice,
                limit: isNaN(depthLimit) ? 15 : depthLimit
            })
        });
        if (!response.ok) {
            throw new Error("Error")
        }
        let Data = await response.json();
        if (Data.status === "success") {
            directions = Data.dirs;
            allTimes = Data.execution_time;
            allSteps = Data.steps;
            tree = Data.tree;
            nodes = Data.expanded;
            return Data.path;
        }
        else {
            return null;
        }
    }
    catch (error) {
        console.log("error", error);
        return null;
    }
}

let ans = document.querySelector(".ans");
let loading = document.querySelector(".ans .loading");
let container = document.querySelector(".ans .container");
let solvable = document.querySelector(".options > span.notsolved");

let left = document.querySelector(".ans .left");
let steps = document.querySelector(".ans .left .data span:first-child");
let moves = document.querySelector(".ans .left .data span:last-child");
let type = document.querySelector(".ans .left .data span:nth-child(2)");
let right = document.querySelector(".ans .right");

let rows = document.querySelectorAll(".row");

let work = document.querySelector(".work");
let workh = document.querySelector(".work h3");
let workContent = document.querySelector(".work .content");

solve.addEventListener("click", async (e) => {
    e.preventDefault();
    let choice = document.querySelector(".search ul li.active").innerText.trim();
    let depthLimit = parseInt(limitIn.value);
    solve.disabled = true;
    solve.innerText = "Solving...";
    solvable.classList.add("notsolved");
    left.style.display = "none";
    right.style.display = "none";
    work.style.display = "none";
    if (loading) loading.style.display = "block";

    if (ans && ans.children[0]) {
        left.querySelectorAll(".step-item").forEach(el => el.remove());
    }

    let [arr] = await Promise.all([
        sendData(choice, depthLimit),
        new Promise((resolve) => setTimeout(resolve, 1000))
    ]);

    if (loading) loading.style.display = "none";

    if (!arr || arr.length === 0) {
        solve.disabled = false;
        solve.innerText = "Solve";
        solvable.classList.add("notsolved");
        left.style.display = "none";
        right.style.display = "none";
        work.style.display = "none";
        return;
    }


    solvable.classList.remove("notsolved");
    left.style.display = "flex";
    right.style.display = "flex";
    work.style.display = "flex";

    gsap.from(".ans .left, .ans .right", {
        y: 30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: "power2.out",
        clearProps: "transform"
    });

    gsap.from(".ans .right .compare .row", {
        x: -30,
        opacity: 0,
        duration: 0.6,
        stagger: 0.20,
        ease: "power2.out",
        delay: 0.2
    });


    steps.innerHTML = `Step 1 of ${arr.length}`;
    moves.innerHTML = directions.length > 0 ? `Move: ${directions[0]}` : "Goal State";
    type.innerHTML = `${choice}`;
    workContent.innerHTML = "";
    workh.innerHTML = `${choice}`;

    for (let i of arr) {
        let idx = arr.indexOf(i);
        let div = document.createElement("div");
        div.classList.add("step-item");
        div.innerHTML = `
        <i class="fa-solid fa-arrow-left"></i>
        <div class="grid">
            <input type="text" class="tile-input" value="${i[0]}" disabled>
            <input type="text" class="tile-input" value="${i[1]}" disabled>
            <input type="text" class="tile-input" value="${i[2]}" disabled>
            <input type="text" class="tile-input" value="${i[3]}" disabled>
            <input type="text" class="tile-input" value="${i[4]}" disabled>
            <input type="text" class="tile-input" value="${i[5]}" disabled>
            <input type="text" class="tile-input" value="${i[6]}" disabled>
            <input type="text" class="tile-input" value="${i[7]}" disabled>
            <input type="text" class="tile-input" value="${i[8]}" disabled>
        </div>
        <i class="fa-solid fa-arrow-right"></i>
        `;

        let prev = div.querySelector(".fa-arrow-left");
        let next = div.querySelector(".fa-arrow-right");

        if (idx === 0) prev.style.visibility = "hidden";
        if (idx === arr.length - 1) next.style.visibility = "hidden";

        prev.addEventListener("click", () => {
            if (idx > 0) {
                div.style.display = "none";
                div.previousElementSibling.style.display = "flex";
                steps.innerHTML = `Step ${idx} of ${arr.length}`;
                moves.innerHTML = `Move: ${directions[idx - 1]}`;
            }
            gsap.from(".ans .left .step-item .grid", {
                x: 30,
                opacity: 0,
                duration: 0.6,
            })
            gsap.from(div.previousElementSibling.querySelectorAll(".tile-input"), {
                scale: 0.7,
                opacity: 0,
                duration: 0.3,
                stagger: 0.03,
                ease: "back.out(1.7)"
            });
        });

        next.addEventListener("click", () => {
            if (idx < arr.length - 1) {
                div.style.display = "none";
                div.nextElementSibling.style.display = "flex";
                steps.innerHTML = `Step ${idx + 2} of ${arr.length}`;
                moves.innerHTML = idx + 1 < directions.length ? `Move: ${directions[idx + 1]}` : "Goal State";
            };
            gsap.from(".ans .left .step-item .grid", {
                x: -30,
                opacity: 0,
                duration: 0.6,
            });
            gsap.from(div.nextElementSibling.querySelectorAll(".tile-input"), {
                scale: 0.7,
                opacity: 0,
                duration: 0.3,
                stagger: 0.03,
                ease: "back.out(1.7)"
            });
        });

        let tiles = div.querySelectorAll(".tile-input");
        tiles.forEach((tile, i) => {
            if (tile.value == 0) {
                tile.classList.add("tile-empty");
            }
            else if (tile.value == arr[arr.length - 1][i]) {
                tile.classList.add("tile-correct");
            }
        });
        left.appendChild(div);
    }

    for (let i = 2; i < left.children.length; ++i) {
        left.children[i].style.display = "none";
    }
    left.children[1].style.display = "flex";
    for (let i = 1; i < rows.length; i++) {
        let algoname = rows[i].children[0].innerText;
        rows[i].children[1].innerHTML = allSteps[algoname];
        rows[i].children[2].innerHTML = Number.isNaN(nodes[algoname]) ? "-" : nodes[algoname];
        rows[i].children[3].innerHTML = Number.isNaN(nodes[algoname]) ? "-" : nodes[algoname];
    }

    let validalgo = Object.keys(allSteps).filter((key) => allSteps[key] !== "-");
    let minTime = Math.min(...validalgo.map((key) => allTimes[key]));
    let bestAlgo = Object.keys(allTimes).find((key) => allTimes[key] === minTime);

    for (let r = 1; r < rows.length; r++) {
        let algoName = rows[r].children[0].innerText.trim();
        rows[r].children[0].style.color = (algoName === bestAlgo) ? "var(--accent-soft)" : "";
    }

    let div = document.createElement("div");
    div.style.display = "flex";
    div.style.flexDirection = "column";
    div.style.justifyContent = "center";
    div.style.alignItems = "center";
    div.style.gap = "10px";
    div.style.padding = " 0 12px";
    div.style.borderRadius = "12px";
    div.style.border = "2px solid var(--accent-soft)";
    div.appendChild(left.children[1].children[1].cloneNode(true));
    let levelSpan = document.createElement("span");
    levelSpan.style.color = "var(--accent-soft)";
    levelSpan.textContent = "Level: 0";
    div.appendChild(levelSpan);

    workContent.appendChild(div);


    for (let i = 0; i < tree.length; ++i) {
        let div = document.createElement("div");
        div.style.display = "flex";
        div.style.justifyContent = "center";
        div.style.alignItems = "center";
        div.style.gap = "20px";
        div.style.marginBottom = "25px";
        for (let j = 0; j < tree[i].length; ++j) {
            if (tree[i][j].level == i) {
                let div2 = document.createElement("div");
                div2.style.display = "flex";
                div2.style.flexDirection = "column";
                div2.style.justifyContent = "center";
                div2.style.alignItems = "center";
                div2.style.gap = "10px";
                div2.style.padding = " 0 12px";
                div2.style.borderRadius = "12px";
                if (tree[i][j].goal) {
                    div2.style.border = "2px solid #22c55e"; // Green for Goal
                } else if (tree[i][j].path) {
                    div2.style.border = "2px solid var(--accent-soft)"; // Blue for chosen path
                } else {
                    div2.style.opacity = "0.55"; // Dim non-chosen branches
                }
                div2.innerHTML = `
                <div class="grid">
                    <input type="text" class="tile-input" value="${tree[i][j].state[0]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[1]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[2]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[3]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[4]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[5]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[6]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[7]}" disabled>
                    <input type="text" class="tile-input" value="${tree[i][j].state[8]}" disabled>
                </div>
                <span>${tree[i][j].move}</span>
                <span style="color: var(--accent-soft)">level: ${tree[i][j].level + 1}</span>
                `;
                div.appendChild(div2);
            }
        }
        workContent.appendChild(div);
    }
    ScrollTrigger.refresh();
    Array.from(workContent.children).forEach((level) => {
        gsap.from(level, {
            x: 40,
            opacity: 0,
            duration: 0.6,
            scrollTrigger: {
                trigger: level,
                start: "top 85%",
                toggleActions: "restart none none reset"
            }
        });
    });

    solve.disabled = false;
    solve.innerText = "Solve";
});


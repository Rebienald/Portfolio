function switchEduTab(tabName) {
    const eduBtn = document.getElementById("tab-education");
    const engBtn = document.getElementById("tab-engagements");
    const eduPane = document.getElementById("pane-education");
    const engPane = document.getElementById("pane-engagements");
    if (tabName === "education") {
        eduBtn.classList.add("active");
        engBtn.classList.remove("active");
        eduPane.style.display = "block";
        engPane.style.display = "none";
    } else {
        engBtn.classList.add("active");
        eduBtn.classList.remove("active");
        engPane.style.display = "block";
        eduPane.style.display = "none";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const treeEntities = document.querySelectorAll(".tree-branch-row, .tree-inst-block, .stage-dot");
    treeEntities.forEach((item) => {
        item.addEventListener("click", () => {
            if (typeof playSelectionTickSound === "function") {
                playSelectionTickSound();
            }
        });
    });
});


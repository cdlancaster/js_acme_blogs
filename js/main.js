//no dependencies functions 1-5

function createElemWithText(element="p", textContent="", className) {
    
    const elem = document.createElement(element);
    elem.textContent = textContent; 
    if(className){
        elem.className = className; 
    }
    return elem; 
}

function createSelectOptions(data) {

    if(!data) return; 

    const options = []; 
    
    for(const user of data) {
        const option = document.createElement("option");
        option.value = user.id; 
        option.textContent = user.name; 
        options.push(option);
    }

    return options;
}

function toggleCommentSection(postId) {
    if(!postId) return; 

    const section = document.querySelector(`section[data-post-id="${postId}"]`);
    if(!section) return null;
    section.classList.toggle("hide");
    return section; 
}

function toggleCommentButton(postId) {
     if(!postId) return; 

    const button = document.querySelector(`button[data-post-id="${postId}"]`); 
    if(!button) return null; 
    button.textContent = button.textContent === "Show Comments" ? "Hide Comments" : "Show Comments";
    return button; 
}

function deleteChildElements(parentElement) {
    
    if(!(parentElement instanceof HTMLElement)) return;
    
    let child = parentElement.lastElementChild; 
    while(child) {
        parentElement.removeChild(child);
        child = parentElement.lastElementChild;
    }

    return parentElement;
}

function addButtonListeners() {
    const buttons = document.querySelectorAll("main button");
    if (!buttons.length) return buttons;

    buttons.forEach((button) => {
        const postId = button.dataset.postId;
        if (postId) {
            button.clickHandler = function (e) {
                toggleComments(e, postId);
            };
            button.addEventListener("click", button.clickHandler);
        }
    });

    return buttons;
}

function removeButtonListeners() {
    const buttons = document.querySelectorAll("main button");
    if (!buttons.length) return buttons;

    buttons.forEach((button) => {
        const postId = button.dataset.postId;
        if (postId && button.clickHandler) {
            button.removeEventListener("click", button.clickHandler);
        }
    });

    return buttons;
}

function createComments(data) {
    if(!data) return;

    const frag = document.createDocumentFragment(); 

    for(const comment of data) {
        const article = document.createElement('article');
        const h3 = createElemWithText('h3', comment.name);
        const p1 = createElemWithText('p', comment.body);
        const p2 = createElemWithText('p', `From: ${comment.email}`);
        article.append(h3,p1,p2);
        frag.append(article); 
    }
    return frag; 
}

function populateSelectMenu(data) {
    if(!data) return; 

    const selectMenu = document.querySelector('#selectMenu');
    const options = createSelectOptions(data); 

    options.forEach((option) => {
        selectMenu.append(option);
    });

    return selectMenu;
}

async function getUsers() {
    
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const users = await response.json();
        return users;
    }
    catch(err) {
        console.error(err);
    } 
}

async function getUserPosts(userId) {

    if(!userId) return;
    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${userId}`);
        const posts = await response.json();
        return posts
    }
    catch(err) {
        console.error(err);
    }
}

async function getUser(userId) {

    if(!userId) return; 
    try{
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${userId}`);
        const user = await response.json();
        return user; 
    }
    catch(err) {
        console.error(err);
    }
}

async function getPostComments(postId) {

    if(!postId) return; 
    try{
        const response = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${postId}`);
        const postComments = await response.json();
        return postComments;
    }
    catch(err){
        console.error(err);
    }
}

async function displayComments(postId) {

    if(!postId) return; 
    const section = document.createElement('section');
    section.dataset.postId = postId; 
    section.classList.add('comments', 'hide');
    const comments = await getPostComments(postId);
    const fragment = createComments(comments);
    section.append(fragment);
    return section; 
}

async function createPosts(data) {
    if(!data) return;
    
    const fragment = document.createDocumentFragment(); 
    for(const post of data) {
        const article = document.createElement('article');
        const h2 = createElemWithText('h2', post.title);
        const p1 = createElemWithText('p', post.body);
        const p2 = createElemWithText('p', `Post ID: ${post.id}`);
        const author = await getUser(post.userId);
        const p3 = createElemWithText('p', `Author: ${author.name} with ${author.company.name}`);
        const p4 = createElemWithText('p', author.company.catchPhrase);
        const button = createElemWithText('button', 'Show Comments');
        button.dataset.postId = post.id; 
        article.append(h2,p1,p2,p3,p4,button);
        const section = await displayComments(post.id);
        article.append(section);
        fragment.append(article); 
    }

    return fragment; 
}

async function displayPosts(posts) {
     
    const main = document.querySelector('main');
    const element = posts ? await createPosts(posts) : createElemWithText('p', "Select an Employee to display their posts.", 'default-text');
        
    main.append(element);
    return element; 
}

function toggleComments(e, postId) {
    if(!e || !postId) return; 
    e.target.listener = true; 
    const section = toggleCommentSection(postId);
    const button = toggleCommentButton(postId);
    const arr = [section, button]; 
    return arr; 
}

async function refreshPosts(posts) {
    if(!posts) return; 
    
    const removeButtons = removeButtonListeners(); 
    const main = deleteChildElements(document.querySelector('main'));
    const fragment = await displayPosts(posts);
    const addButtons = addButtonListeners();
    const arr = [removeButtons, main, fragment, addButtons];
    return arr; 
}

async function selectMenuChangeEventHandler(e) {
    if (!e) return;
    const selectMenu = document.getElementById("selectMenu");
    if (selectMenu) selectMenu.disabled = true;

    const userId = e?.target?.value || 1;
    const posts = await getUserPosts(userId);
    const refreshPostsArray = await refreshPosts(posts);

    if (selectMenu) selectMenu.disabled = false;
    return [userId, posts, refreshPostsArray];
}


async function initPage() {
    const users = await getUsers();
    const select = populateSelectMenu(users);
    return [users, select];
}

function initApp() {
    initPage();
    const selectMenu = document.getElementById('selectMenu');
    selectMenu.addEventListener("change", selectMenuChangeEventHandler);
}

document.addEventListener("DOMContentLoaded", initApp);

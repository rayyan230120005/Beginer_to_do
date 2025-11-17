(function (){
    const form =document.getElementById('todo-form');
    const textel=document.getElementById('todo-text');
    const duedt=document.getElementById('todo-due');
    const peio=document.getElementById('todo-priority');
    const addBtn=document.getElementById('add-btn');
    const listel=document.getElementById('todos');
    const countsel=document.getElementById('counts');
    const clearBtn=document.getElementById('clear-completed');
    const resetbtn=document.getElementById('reset');
    constfilterbuttons=document.querySelectorAll('.chip');

    const STORAGE_KEY='todos_vanilla_v1';
    let todos=load() || [];
    let editingId=null;

    function uid()
    {
        return Date.now().toString(36)+Math.random().toString(36).slice(2,8);

    }
    function save()
    {
        try{
            localStorage.setItem(STORAGE_KEY,JSON.stringify(todos));
        }
        catch(e)
        {
            console.error('Could not save todos',e);
        }
    }
    function load()
    {
        try{
            const raw=localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw):[];
        }
        catch(e)
        {
            return [];
        }
    }
    function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (s) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[s]));
    }
    function render(){
        const prioOrder={high:0,medium:1,low:2};
        const items=todos.slice().sort((a,b)=>{
            if(a.priority!== b.priority) return prioOrder[a.priority]-prioOrder[b.priority];
            return new Date(a.createdAt())- new Date(b.createdAt());

        })
        .filetr((t)=>{
            if(filter==='all')return true;
            if(filter==='active')return !t.completed;
            return t.completed;
        });
        listel.innerHTML='';
        if(items.length===0)
        {
            const empty=document.createElement('div');
            empty.textContent='No todos - add your first task! ';
            empty.style.color='var(--muted)';
            empty.style.padding='12px 0';
            listel.appendChild(empty);
        }
        items.forEach((todo)=>{
            const li=document.createElement('li');
            li.className='todo-item';
            li.dataset.id=todo.id;
            const titleClass=todo.completed ? 'todo-title completed':'todo-title';
            const dueText=todo.due ? 'Due ${todo.due}':'No due date';
            const safeText=escapeHtml(todo.text);
            
      li.innerHTML = `
        <div class="todo-left">
          <input type="checkbox" class="chk" ${todo.completed ? 'checked' : ''} aria-label="Toggle complete" />
          <div>
            <div class="${titleClass}">${safeText}</div>
            <div class="todo-meta">${dueText} • ${todo.priority}</div>
          </div>
        </div>
        <div class="controls">
          <button class="small ghost edit" type="button" aria-label="Edit task">Edit</button>
          <button class="small ghost delete" type="button" aria-label="Delete task">Delete</button>
        </div>
      `;
       const chk=li.querySelector('.chk');
       chk.addEventListener('change',()=>toggleComplete(todo.id));
       const del=li.querySelector('.delete');
       del.addEventListener('click',()=>removeTodo(todo.id));
       const edit=li.querySelector('.edit');
       edit.addEventListener('click',()=>startEdit(todo));
       listel.appendChild(li);
        });
        countsel.textContent= `${todos.filter((t) => !t.completed).length} items left`;
    }
    function addTodo(text,due,priority)
    {
        const item={
            id:uid(),text,due:due||null,priority,completed:false,createdAt:new Date().toISOString(),

        };
        todos.push(item);
        save();
        render();
    }
    function startEdit(todo)
    {
        editingId=todo.id;
        textel.value=todo.text;
        dueel.value=todo.due||'';
        peio.value=todo.priority|| 'medium';
        addBtn.textContent='Save';
        textel.focus();
    }
    function finishEdit()
    {
        const t=todos.find((x)=>x.id===editingId)
        if(!t){
            resetForm();
            return;
        }
        t.text=textel.vale.trim();
        t.due=dueel.value() || null;
        t.priority=peio.value;
        editingId=null;
        save();
        render();
        resetForm();
    }
    function resetForm(){
        form.reset();
        addBtn.textContent='Add';
        editingId=null;
    }
    function toggleComplete(id){
        const t=todos.find((x)=>x.id===id);
        if(!t)return ;
        t.completed=!t.completed;
        save();
        render();
    }
    function clearCompleted(){
        todos=todos.filter((x)=> !x.completed);
        save();
        render();
    }
    function resetAll(){
        if(confirm('reset all todos?')){
            todos=[];
            save();
            render();
        }
    }
    form.addEventListener('submit',(e)=>
    {
        e.preventDefault();
        const val=textel.value().trim();
        if(!val)return;
        if(editingId){
            finishEdit();
            return;
        }
        addTodo(val,duedt.value,peio.value);
        resetForm();
    });
    clearBtn.addEventListener('click',clearCompleted);
    resetbtn.addEventListener('click',resetAll);
    filterButtons.forEach((btn)=>
        btn.addEventListener('click',()=> {
           filterButtons.forEach((b)=>b.classList.remove('active'));
           btn.classList.add('active');
           filter=btn.dataset.filter;
           render();
        })
    );
    render();
    window._TODOS={
        get: ()=>todos,
        save,load,render,
    }; 
})();
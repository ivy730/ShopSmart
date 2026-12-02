const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat('en-PH', {style:'currency', currency:'PHP'}).format(Number(value)||0);
const today = new Date();
const dateInputValue = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
$('todayLabel').textContent = today.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
$('expenseDate').value = dateInputValue;

function load(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
let expenses = load('shopsmart-expenses', []);
let shoppingItems = load('shopsmart-shopping', []);
let budget = Number(load('shopsmart-budget', 10000));
function save(){localStorage.setItem('shopsmart-expenses',JSON.stringify(expenses));localStorage.setItem('shopsmart-shopping',JSON.stringify(shoppingItems));localStorage.setItem('shopsmart-budget',JSON.stringify(budget))}
function total(){return expenses.reduce((sum,item)=>sum+Number(item.amount),0)}
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function categoryEmoji(category){return ({Food:'🍽️',Groceries:'🛒',Transportation:'🚌',School:'📚',Bills:'🧾',Shopping:'🛍️',Other:'📌'})[category]||'📌'}
function renderDashboard(){
 const spent=total(), remaining=budget-spent, percent=budget>0?Math.min(100,spent/budget*100):0;
 $('totalExpenses').textContent=money(spent);$('budgetAmount').textContent=money(budget);$('remainingBudget').textContent=money(remaining);
 $('budgetPercent').textContent=`${Math.round(percent)}%`; $('budgetProgress').style.width=`${percent}%`;
 $('spentLegend').textContent=money(spent);$('leftLegend').textContent=money(remaining);
 $('recentExpenses').innerHTML=expenses.length?expenses.slice().sort((a,b)=>b.created-a.created).slice(0,4).map(item=>`<div class="recent-item"><div class="category-icon">${categoryEmoji(item.category)}</div><div class="recent-info"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.category)} · ${formatDate(item.date)}</small></div><div class="recent-amount">${money(item.amount)}</div></div>`).join(''):'<div class="empty-state">No expenses yet. Add your first expense to get started.</div>';
 $('expensePageTotal').textContent=money(spent);
}
function formatDate(date){if(!date)return '';return new Date(date+'T00:00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderExpenses(){
 $('expenseCount').textContent=`${expenses.length} record${expenses.length===1?'':'s'}`;
 const sorted=expenses.slice().sort((a,b)=>b.date.localeCompare(a.date));
 $('expenseTable').innerHTML=sorted.length?sorted.map(item=>`<tr><td><strong>${escapeHTML(item.name)}</strong></td><td>${escapeHTML(item.category)}</td><td>${formatDate(item.date)}</td><td><strong>${money(item.amount)}</strong></td><td><button class="delete-btn" data-delete-expense="${item.id}" aria-label="Delete ${escapeHTML(item.name)}">Delete</button></td></tr>`).join(''):'<tr><td colspan="5" class="empty-state">No transactions to display.</td></tr>';
 renderDashboard();
}
$('expenseForm').addEventListener('submit',e=>{
 e.preventDefault();const name=$('expenseName').value.trim(),amount=Number($('expenseAmount').value),category=$('expenseCategory').value,date=$('expenseDate').value;
 if(!name||!Number.isFinite(amount)||amount<=0||!date){toast('Please enter valid expense details.');return}
 expenses.push({id:Date.now(),name,amount,category,date,created:Date.now()});save();e.target.reset();$('expenseDate').value=dateInputValue;renderExpenses();toast('Expense saved successfully!');
});
$('expenseTable').addEventListener('click',e=>{const id=Number(e.target.dataset.deleteExpense);if(!id)return;expenses=expenses.filter(item=>item.id!==id);save();renderExpenses();toast('Expense deleted.')});
$('editBudget').addEventListener('click',()=>{const value=prompt('Enter your monthly budget in pesos:',budget);if(value===null)return;const next=Number(value);if(!Number.isFinite(next)||next<=0){toast('Please enter a budget greater than zero.');return}budget=next;save();renderDashboard();toast('Monthly budget updated.')});

const products=[
 {name:'Jasmine Rice',unit:'1 kg',category:'Groceries',emoji:'🍚',prices:[['Market Basket',58],['Daily Mart',62],['Value Store',55]]},
 {name:'Fresh Milk',unit:'1 liter',category:'Groceries',emoji:'🥛',prices:[['Market Basket',98],['Daily Mart',92],['Value Store',105]]},
 {name:'Cooking Oil',unit:'1 liter',category:'Groceries',emoji:'🫒',prices:[['Market Basket',115],['Daily Mart',109],['Value Store',112]]},
 {name:'Laundry Detergent',unit:'800 g',category:'Household',emoji:'🧺',prices:[['Market Basket',135],['Daily Mart',129],['Value Store',142]]},
 {name:'Bath Soap',unit:'per bar',category:'Personal care',emoji:'🧼',prices:[['Market Basket',42],['Daily Mart',39],['Value Store',45]]},
 {name:'Toothpaste',unit:'150 ml',category:'Personal care',emoji:'🪥',prices:[['Market Basket',89],['Daily Mart',94],['Value Store',85]]},
 {name:'Dishwashing Liquid',unit:'500 ml',category:'Household',emoji:'🧽',prices:[['Market Basket',76],['Daily Mart',72],['Value Store',79]]},
 {name:'Eggs',unit:'per dozen',category:'Groceries',emoji:'🥚',prices:[['Market Basket',108],['Daily Mart',115],['Value Store',105]]},
 {name:'Tissue Paper',unit:'4 rolls',category:'Household',emoji:'🧻',prices:[['Market Basket',65],['Daily Mart',61],['Value Store',68]]}
];
let activeFilter='All';
function renderProducts(){
 const term=$('productSearch').value.toLowerCase();
 const filtered=products.filter(p=>(activeFilter==='All'||p.category===activeFilter)&&p.name.toLowerCase().includes(term));
 $('comparisonGrid').innerHTML=filtered.length?filtered.map(p=>{const min=Math.min(...p.prices.map(x=>x[1]));return `<article class="product-card"><div class="product-top"><div class="product-emoji">${p.emoji}</div><span class="category-tag">${p.category}</span></div><h3>${p.name}</h3><p class="product-unit">${p.unit}</p><div style="margin-top:12px">${p.prices.slice().sort((a,b)=>a[1]-b[1]).map(([store,price])=>`<div class="store-price"><span>${store}</span><strong class="${price===min?'best-price':''}">${money(price)} ${price===min?'<span class="best-label">LOWEST</span>':''}</strong></div>`).join('')}</div></article>`}).join(''):'<div class="panel empty-state">No matching products found.</div>';
}
$('productSearch').addEventListener('input',renderProducts);
document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.classList.remove('active'));btn.classList.add('active');activeFilter=btn.dataset.filter;renderProducts()}));

function renderShopping(){
 const done=shoppingItems.filter(x=>x.done).length,totalItems=shoppingItems.length,percent=totalItems?done/totalItems*100:0;
 $('shoppingProgressText').textContent=`${done} of ${totalItems} completed`;$('shoppingProgressPercent').textContent=`${Math.round(percent)}%`;$('shoppingProgress').style.width=`${percent}%`;
 $('shoppingRemaining').textContent=`${totalItems-done} item${totalItems-done===1?'':'s'} remaining`;
 $('shoppingItems').innerHTML=shoppingItems.length?shoppingItems.map(item=>`<div class="shopping-item ${item.done?'done':''}"><input type="checkbox" data-check-item="${item.id}" ${item.done?'checked':''} aria-label="Mark ${escapeHTML(item.name)} completed"><span>${escapeHTML(item.name)}</span><button class="remove-item" data-remove-item="${item.id}" aria-label="Remove ${escapeHTML(item.name)}">×</button></div>`).join(''):'<div class="empty-state">Your shopping list is empty. Add an item above.</div>';
}
$('shoppingForm').addEventListener('submit',e=>{e.preventDefault();const name=$('shoppingItem').value.trim();if(!name)return;shoppingItems.push({id:Date.now(),name,done:false});$('shoppingItem').value='';save();renderShopping();toast('Item added to your list.')});
$('shoppingItems').addEventListener('change',e=>{const id=Number(e.target.dataset.checkItem);if(!id)return;const item=shoppingItems.find(x=>x.id===id);if(item)item.done=e.target.checked;save();renderShopping()});
$('shoppingItems').addEventListener('click',e=>{const id=Number(e.target.dataset.removeItem);if(!id)return;shoppingItems=shoppingItems.filter(x=>x.id!==id);save();renderShopping();toast('Item removed.')});
$('clearCompleted').addEventListener('click',()=>{shoppingItems=shoppingItems.filter(x=>!x.done);save();renderShopping();toast('Completed items cleared.')});

function navigate(page){
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active-page',p.id===page));
 document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
 $('pageName').textContent=({dashboard:'Dashboard',expenses:'Expenses',compare:'Price comparison',shopping:'Shopping list'})[page]||'Dashboard';
 $('sidebar').classList.remove('open');window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-page]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();navigate(a.dataset.page)}));
document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',()=>navigate(a.dataset.go)));
$('menuToggle').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
window.addEventListener('hashchange',()=>{const page=location.hash.slice(1);if(['dashboard','expenses','compare','shopping'].includes(page))navigate(page)});
if(['dashboard','expenses','compare','shopping'].includes(location.hash.slice(1)))navigate(location.hash.slice(1));
renderExpenses();renderProducts();renderShopping();

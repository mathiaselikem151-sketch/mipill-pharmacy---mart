//NAME: MATHIAS HLORMENU KLOJO
//INDEX NUMBER: 2526401543

Mipill Pharmacy & Mart
A website for Mipill Pharmacy & Mart. Customers can browse products and services, search the shop, add items to a cart and send us a message. It works on computers and phones.


/=============/
 What it does
/============/
Home page: About section with links to the Pharmacy and Mart, featured services and products, a contact form and opening hours.
Shop page: Mart, Pharmacy and Services sections, with a search bar that filters as you type.
Cart: a popup where customers add or remove items, change quantities and see the total in GH₵. The cart is remembered if the page is refreshed.
Contact form: sends messages to our email through Forms.

/=================/
  How to open it
/================/
On your computer
Extract the folder
Open the  folder.
Double-click index.html. It opens in your browser.

through link use: 
https://mipill-pharmacy.vercel.app

/=============================================/
HOW I BUILT MY FIRST WEBSITE FOR A REAL CLIENT
/=============================================/

The name of the company is Mipill Pharmacy & Mart and what they do is sell drugs and 

/=============================================/
Design and architecture:
/=============================================/
I wanted the website to say it for a pharmacy without you even reading anything, the colours and the design says it all. I made sure i made everything balanced and also assessable by mobile users.

/=============================================/
Behind the scenes
/=============================================/
All products and services are kept in one file, so adding or changing an item takes one line.
The colours are controlled from one place which is the :ROOT{}, so the whole site's look 
can be changed quickly.

/=============================================/
The hard part:
/=============================================/
Where i suffered the most would be the java aspect, there were times running a code wont work, so i had to look through all over again to find the error, another thing that gave me a headache was choosing the right colours, i brainstorm for hours looking for the right 
colour tone to pick for the background and text 

/=============================================/
Conclusion:
/=============================================/
In all i learnt a lot and hope to get better and also lean from this feild

/=============================================/
Admin page (add, edit, remove items)
/=============================================/
Open https://mipill-pharmacy.vercel.app/admin.html

Setup on Vercel:
1. Storage: a PUBLIC Blob store connected to the project.
2. Environment Variables (Secret, Production and Preview):
   ADMIN_SUPER_PASSWORD = the superadmin password
   ADMIN_SECRET = a long random text. Never change it, or all workers must be added again.
3. Upload the files and redeploy.

Superadmin: log in with the name superadmin. Can do everything, add/remove workers and reset passwords.
Workers: log in with their name and one-time code, then create their own password. Can add, edit and remove items, but not manage users.
The superadmin password is changed in Vercel, then redeploy.

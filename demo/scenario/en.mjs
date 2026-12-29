// 체험 페이지의 지어낸 기록(ADR 0171). said: AI 가 쓴 원문, title/gist/detail: 도슨트의 설명. [대괄호] 는 굵은 글씨가 된다.
export const WORDS = { decide: "Decide", goOn: "Good, keep going", what: "What does this mean?" };
export const SESSIONS = {
	"01": { request: "Add login to my shop", items: [
		{ said: "Google login is connected. It works locally, but the deployed address needs its callback URL registered in the Google console.\n\nAddress to register: https://shop.example.com/api/auth/callback", title: "Tell Google your shop's address", gist: "Google login is built. Register this address so it also works on the real site.", detail: "1. Open the Google console (console.cloud.google.com).\n2. Go to APIs & Services > Credentials.\n3. Open the login item you made and paste the address above into the [callback URL] box." },
		{ said: "Built the login screen and kept people signed in with a session cookie. Passwords are hashed with bcrypt. All 12 tests pass.", title: "Your shop now has a login screen", gist: "Sign in once and you stay signed in, even after closing the browser.", detail: "When you sign in, the server leaves a [session cookie] in your browser. Next time, it uses that to recognize you." },
		{ said: "rm -rf src/legacy-auth", title: "Deleted the old, unused login folder", gist: "This is hard to undo. If you needed a file in it, ask now.", detail: "The new login made this folder unnecessary." },
		{ said: "Made a plan. Create the users table, add the login screen and API, then connect Google login.", title: "Login will be built in four steps", gist: "A place for member data, a login screen, Google login, then a check.", detail: "Three steps are done so far." },
	] },
	"02": { request: "Let people change the quantity in the cart", items: [
		{ said: "Connecting the stock check API to the cart. The quantity buttons are done, and simultaneous orders are left.", title: "Quantity buttons work, now adding a stock check", gist: "Handling two people grabbing the last item at once.", detail: "The button stops when stock runs out." },
		{ said: "Added quantity buttons. You can change it with plus and minus.", title: "The cart has plus and minus buttons", gist: "The total changes right away.", detail: "Not on the real site yet." },
	] },
	"03": { request: "Product search is too slow", items: [
		{ said: "Adding an index to product names and measuring the speed.", title: "Making search faster and timing it", gist: "It now finds items quickly even with many products.", detail: "Product names now have an [index]." },
	] },
	"04": { request: "Payments sometimes fail. Find out why", items: [
		{ said: "What should happen when a payment fails?", title: "Decide what happens when a payment fails", gist: "Pick one and the AI continues.", detail: "Retrying is easier for customers but takes a little longer.", options: ["Retry up to three times","Tell the customer right away"] },
		{ said: "Found the cause. If the payment company takes over 5 seconds, the order stays but the payment is canceled.", title: "Errors came from slow payment replies", gist: "After 5 seconds the order stayed but the payment was canceled.", detail: "Three helpers checked the logs, code and tests." },
	] },
	"05": { request: "Analyze the payment logs", items: [
		{ said: "Checked 1,204 payment logs. All 37 failures were slow replies.", title: "Checked 1,204 payment records", gist: "All 37 failures were slow replies.", detail: "No other cause was found." },
	] },
	"06": { request: "Read the payment code", items: [
		{ said: "The timeout path in payment.ts does not cancel the order.", title: "Found where a slow payment leaves the order open", gist: "One place to fix.", detail: "It is in payment.ts." },
	] },
	"07": { request: "Reproduce the payment failure", items: [
		{ said: "Delaying the reply to 6 seconds causes the same error.", title: "Made the same error happen again", gist: "A delayed reply fails the same way.", detail: "Use this to check the fix." },
	] },
	"08": { request: "Move the order data to the new server overnight", items: [
		{ said: "Moved 31,200 of 48,000 orders. About 40 minutes left.", title: "About two thirds of the orders are moved", gist: "31,200 of 48,000 are done, about 40 minutes left.", detail: "The original is copied, not deleted." },
	] },
	"09": { request: "Add a sales table to the admin screen", items: [
		{ said: "Writing the daily sales query.", title: "Building the part that adds up daily sales", gist: "Preparing the numbers for the table.", detail: "Refunds are left out." },
	] },
	"10": { request: "Make the menu look good on phones", items: [
		{ said: "Applied a responsive layout. The originals of 3 menu photos are missing, so placeholders are in. Please put the originals in public/menu.", title: "Add 3 menu photos", gist: "The phone screen is done, but placeholder pictures are in for now.", detail: "1. Get the 3 photos ready.\n2. Put them in the folder above.\n3. Tell the AI \"photos are in\"." },
	] },
	"11": { request: "Show our opening hours", items: [
		{ said: "Put the opening hours at the top and show closed days as closed.", title: "Opening hours show at the top", gist: "Closed days say closed.", detail: "You can set each day separately." },
	] },
	"12": { request: "I want to add photos to my travel notes", items: [
		{ said: "Built photo upload. Anything over 5MB is shrunk automatically.", title: "You can add photos to your travel notes", gist: "Photos that are too big are shrunk for you.", detail: "Only the size changes." },
	] },
	"13": { request: "Put the new blog version online", items: [
		{ said: "The build is done and it is being uploaded to the server.", title: "Putting the new blog version online", gist: "Posts and photos stay the same.", detail: "It can go back to the old version." },
	] },
	"14": { path: "/srv/sites/blog/.worktrees/ko", branch: "feat/ko", worktree: "ko", request: "Translate my blog posts into Korean", items: [
		{ said: "Translated 18 posts into Korean.", title: "Translated 18 blog posts into Korean", gist: "Titles and photo captions too.", detail: "Not published yet." },
	] },
};
/** [단어, 쉬운 뜻, AI 가 하는 말, 나에게 뜻하는 것] */
export const TERMS = [
	["callback URL","The address that brings people back to your site after they sign in.","I registered the callback URL in the Google console.","If it is wrong, people get stuck after signing in with Google."],
	["session cookie","A small note kept in your browser that says you are signed in.","I keep the login state with a session cookie.","People do not have to sign in again every time."],
	["index","A lookup table that finds data fast, like the index at the back of a book.","I added an index to the product name column.","Search stays fast as products grow."],
	["deploy","Putting what you built on the real site so others can see it.","I will deploy after the build passes.","Until this is done, visitors still see the old version."],
	["API","A set counter where programs ask each other for things.","I connected the stock check API to the cart.","Your cart can now ask how many items are left."],
	["rollback","Going back to the version before the change.","If something breaks, I will roll back.","You can undo a bad update."],
];

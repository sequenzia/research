import { test, expect, type Page } from "@playwright/test";

// Intercept the SDK's HTTP boundary in this browser only. No test identities,
// bypasses or privileged credentials are included in application code.
const home = "http://127.0.0.1:3102/studies/codex-ecosystem";
const service = "http://127.0.0.1:54321";
const me = "10000000-0000-4000-8000-000000000001";
const other = "10000000-0000-4000-8000-000000000002";
const user = {id:me,email:"reader@example.invalid",role:"authenticated",aud:"authenticated",app_metadata:{},user_metadata:{}};
const session = {user, access_token:"test-local",refresh_token:"test-only",token_type:"bearer", expires_in:3600, expires_at:Math.floor(Date.now()/1000)+3600};
const root = { id:"root",body:"Sample question",author_id:other,author:{display_name:"Colleague"},created_at:"2026-12-15T10:00:00Z",edited_at:null,parent_id:null };
async function simulate(page: Page, member: boolean, signedIn=true) {
  let reads = 0;
  let otp: {create_user:boolean}|null = null;
  const comments = [root];
  if (signedIn) await page.addInitScript(value=>localStorage.setItem("sb-127-auth-token",JSON.stringify(value)),session);
  await page.route(service+"/**",async route=>{
    const req=route.request();
    const url=new URL(req.url());
    if (req.method()==="OPTIONS") return route.fulfill({status:204});
    if (url.pathname==="/auth/v1/otp") {
      otp=req.postDataJSON();
      return route.fulfill({json:{}});
    }
    if (url.pathname==="/auth/v1/logout") return route.fulfill({status:204});
    if (url.pathname==="/auth/v1/user") return route.fulfill({json:user});
    if (url.pathname==="/rest/v1/discussion_members") return route.fulfill({json: member ? [{id:me}] : []});
    if (url.pathname==="/rest/v1/comments") {
      if(req.method()==="GET") {
        reads++;
        const matches = url.searchParams.get("article_id")==="eq.sr-001";
        return route.fulfill({json: matches ? comments : []});
      }
      const payload = req.postDataJSON();
      if(req.method()==="POST") {
        expect(payload).toEqual({article_id:"sr-001",body:"My reply",parent_id:"root"});
        comments.push({...root, ...payload,id:"mine",author_id:me,author:{display_name:"Reader"}});
      } else {
        expect(req.method()).toBe("PATCH");
        expect(url.searchParams.get("author_id")).toBe("eq."+me);
        expect(url.searchParams.get("id")).toBe("eq.mine");
        expect(payload).toEqual({body:"Revised reply"});
        comments[1].body=payload.body;
      }
      return route.fulfill({json:{id:"mine"}});
    }
    return route.abort();
  });
  return { readCount:()=>reads, sent:()=>otp };
}

test("sign-in never creates an account and never fetches guest comments",async ({page})=>{
  const api=await simulate(page,false,false);
  await page.goto(home);
  await page.getByText("Sign in to discuss").click();
  await page.getByLabel("Email address").fill(user.email);
  await page.getByText("Send sign-in link").click();
  await expect(page.getByRole("status").filter({hasText:"check your email"})).toBeVisible();
  expect(api.sent()).toMatchObject({create_user:false});
  expect(api.readCount()).toBe(0);
});

test("signed-in nonmembers cannot load discussion", async ({page})=>{
  const api=await simulate(page,false);
  await page.goto(home);
  await expect(page.locator("#discussion")).toContainText("doesn’t have discussion access");
  await expect(page.locator("textarea")).toHaveCount(0);
  expect(api.readCount()).toBe(0);
});

test("member can reply, edit their reply, switch articles and sign out", async ({page})=>{
  await simulate(page,true);
  await page.goto(home);
  await expect(page.getByText("Sample question")).toBeVisible();
  await expect(page.getByRole("button",{name:"Edit"})).toHaveCount(0);
  await page.getByText("Reply",{exact:true}).click();
  await page.locator("textarea").fill("My reply");
  await page.getByText("Post reply").click();
  await expect(page.getByText("In reply to Colleague")).toHaveAttribute("href","#comment-root");
  await page.getByRole("button",{name:"Edit"}).click();
  await page.locator("textarea").fill("Revised reply");
  await page.getByText("Save changes").click();
  await expect(page.getByText("Revised reply")).toBeVisible();
  await page.goto(home.replace("codex-ecosystem","ai-agent-software-factories"));
  await expect(page.locator("#discussion")).toContainText("Start the discussion");
  await page.getByRole("button",{name:"Account"}).click();
  await page.getByText("Sign out").click();
  await expect(page.getByText("Sign in to discuss")).toBeVisible();
  await expect(page.locator("textarea")).toHaveCount(0);
});

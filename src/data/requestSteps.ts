export interface RequestStep {
  id: string;
  layer: string;
  title: string;
  body: string;
  file: string;
  lang: "html" | "python" | "sql" | "http";
  code: string;
  /** The line the request is on, counted from 1. */
  activeLine: number;
}

export const requestSteps: readonly RequestStep[] = [
  {
    id: "browser",
    layer: "Browser",
    title: "You click “Publish”",
    body: "The browser sends a POST request. This layer is HTML, CSS and JavaScript.",
    file: "post_form.html",
    lang: "html",
    code: `<form method="post" action="/posts/new/">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Publish</button>
</form>`,
    activeLine: 4,
  },
  {
    id: "view",
    layer: "URL and view",
    title: "Django finds the right view",
    body: "The URL pattern picks the Python function that handles it.",
    file: "urls.py, views.py",
    lang: "python",
    code: `path("posts/new/", views.post_create)

def post_create(request):
    form = PostForm(request.POST or None)
    if form.is_valid():
        post = form.save()
        return redirect(post)
    return render(request, "post_form.html", {"form": form})`,
    activeLine: 1,
  },
  {
    id: "model",
    layer: "Model",
    title: "The model checks the data",
    body: "Django's ORM turns a Python object into a query.",
    file: "models.py",
    lang: "python",
    code: `class Post(models.Model):
    title = models.CharField(max_length=200)
    body = models.TextField()
    published = models.DateTimeField(auto_now_add=True)

    def get_absolute_url(self):
        return reverse("post_detail", args=[self.pk])`,
    activeLine: 2,
  },
  {
    id: "database",
    layer: "Database",
    title: "The database saves it",
    body: "One new row, stored safely.",
    file: "The SQL Django writes",
    lang: "sql",
    code: `INSERT INTO blog_post (title, body, published)
VALUES (
  'Hello, Django',
  'My first post.',
  '2027-02-03 10:15:00'
);`,
    activeLine: 1,
  },
  {
    id: "response",
    layer: "Response",
    title: "The page comes back",
    body: "302 redirect, then 200 OK. The light turns mint and returns to the top.",
    file: "Response",
    lang: "http",
    code: `HTTP/1.1 302 Found
Location: /posts/1/

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8`,
    activeLine: 4,
  },
];

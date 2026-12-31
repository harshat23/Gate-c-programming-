const R = String.raw;
const NODE = R`struct node { int data; struct node *next; };`;
const TN = R`struct node { int data; struct node *left, *right; };`;
const H = '#include <stdlib.h>\n#include <string.h>\n';
const LIST = H+R`@@
struct node *mk(int n){struct node*h=0,**t=&h;int i;for(i=1;i<=n;i++){*t=calloc(1,sizeof **t);(*t)->data=i;t=&(*t)->next;}return h;}
void show(struct node*h){while(h){printf("%d ",h->data);h=h->next;}}
`;
const TREE = H+R`@@
struct node *nn(int d,struct node*l,struct node*r){struct node*t=malloc(sizeof *t);t->data=d;t->left=l;t->right=r;return t;}
struct node *ins(struct node*t,int k){if(!t)return nn(k,0,0);if(k<t->data)t->left=ins(t->left,k);else t->right=ins(t->right,k);return t;}
void in(struct node*t){if(t){in(t->left);printf("%d ",t->data);in(t->right);}}
void pre(struct node*t){if(t){printf("%d ",t->data);pre(t->left);pre(t->right);}}
void post(struct node*t){if(t){post(t->left);post(t->right);printf("%d ",t->data);}}
`;
module.exports = ({ T, mcq, nat, msq }) => {
T('stack');
nat(1,1,'out','What is the value of this postfix expression? All numbers have one digit.\n\n8 2 3 ^ / 2 3 * + 5 1 * -\n\n^ means "to the power of".','',2,
`Push numbers and use the top two for each operator. 2 3 ^ = 8. 8 8 / = 1. 2 3 * = 6. 1 6 + = 7. 5 1 * = 5. 7 5 - = 2.`,
`Using the wrong order for / and -. The value that was pushed first is the left operand.`,
{chk:H+R`int main(void){const char*s="823^/23*+51*-";int k[20],t=0;for(;*s;s++){if(*s>='0'&&*s<='9')k[t++]=*s-'0';else{int b=k[--t],a=k[--t],r=1,i;if(*s=='^'){for(i=0;i<b;i++)r*=a;}else r=*s=='+'?a+b:*s=='-'?a-b:*s=='*'?a*b:a/b;k[t++]=r;}}printf("%d",k[0]);return 0;}`,out:'2'});
mcq(2,2,'trace','What is the postfix form of a + b * c - d ^ e ^ f? ^ is right associative and has the highest precedence. The operators + and - are left associative.','',['a b c * + d e f ^ ^ -','a b c * + d e ^ f ^ -','a b + c * d e f ^ ^ -','a b c * d e f ^ ^ - +'],
`b * c first: b c *. Then a + (b c *): a b c * +. ^ groups from the right: d ^ (e ^ f) becomes d e f ^ ^. The last operator is the minus.`,
`Grouping d ^ e ^ f from the left. In the stack algorithm, do not pop a ^ when another ^ arrives.`,
{chk:H+R`int p(char c){return c=='^'?3:(c=='*'||c=='/')?2:(c=='+'||c=='-')?1:0;}
int main(void){const char*s="a+b*c-d^e^f";char k[20],o[40];int t=0,n=0;for(;*s;s++){if(*s>='a'){o[n++]=*s;continue;}while(t&&(p(k[t-1])>p(*s)||(p(k[t-1])==p(*s)&&*s!='^')))o[n++]=k[--t];k[t++]=*s;}while(t)o[n++]=k[--t];for(t=0;t<n;t++)printf(t?" %c":"%c",o[t]);return 0;}`});
msq(2,2,'trace','The numbers 1, 2, 3, 4 are pushed on an empty stack in this order. Pops can happen at any time, and each popped number is printed. Which outputs are possible?','',['*2 1 4 3','*3 2 4 1','4 3 1 2','3 1 2 4'],
`2 1 4 3: push 1, 2, pop 2, 1, push 3, 4, pop 4, 3. 3 2 4 1 also works. For 4 3 1 2: when 4 comes out first, 1, 2, 3 are in the stack, so 2 must come out before 1. For 3 1 2 4: after 3, the top is 2, not 1.`,
`Checking only the first number. The rule: after a number x is printed, the smaller numbers that are still inside must come out in decreasing order.`,
{chk:R`int ok(const int*o){int s[5],t=0,n=1,i=0;while(i<4){if(t&&s[t-1]==o[i]){t--;i++;}else if(n<=4)s[t++]=n++;else return 0;}return 1;}
int main(void){int a[4][4]={{2,1,4,3},{3,2,4,1},{4,3,1,2},{3,1,2,4}},i;for(i=0;i<4;i++)printf("%d",ok(a[i]));return 0;}`,bits:1});
nat(2,2,'count','The numbers 1, 2, 3, 4 are pushed on an empty stack in this order. Pops can happen at any time. How many different output orders are possible when all numbers are popped?','',14,
`The answer is the Catalan number C(n) = (2n)! / ((n+1)! n!). For n = 4: 8! / (5! 4!) = 40320 / 2880 = 14.`,
`Answering 4! = 24. The stack cannot make every order.`,
{chk:R`int c(int in,int st){if(!in&&!st)return 1;return(in?c(in-1,st+1):0)+(st?c(in,st-1):0);}
int main(void){printf("%d",c(4,0));return 0;}`,out:'14'});
mcq(1,1,'out','',R`int s[10], top = -1;
void push(int x) { s[++top] = x; }
int pop(void) { return s[top--]; }
int main(void) {
    int a, b;
    push(5); push(8); push(2);
    a = pop(); b = pop();
    push(a - b);
    push(pop() * 3);
    a = pop();
    printf("%d %d", a, pop());
    return 0;
}`,['-18 5','18 5','-18 8','-6 5'],
`a = 2 and b = 8. a - b = -6 is pushed. It is popped, multiplied by 3 and pushed again: -18. The next pop gives -18, and the last pop gives 5.`,
`Swapping a and b. The first pop gives the last pushed value.`);
mcq(1,2,'blank','A stack uses an array s[MAX] and the variable top. top is the index of the next free place, and it starts at 0. Which pair of statements is correct for push(x) and pop()?','',[
's[top++] = x; and return s[--top];','s[++top] = x; and return s[top--];','s[top++] = x; and return s[top--];','s[++top] = x; and return s[--top];'],
`top is the free place, so store first and then increase top. For pop, the last value is one place below top, so decrease first and then read.`,
`Choosing the version for top = -1. First check what top means: the last used place or the next free place.`,
{chk:R`int s[4],top=0;void push(int x){s[top++]=x;}int pop(void){return s[--top];}
int main(void){push(1);push(2);push(3);push(4);printf("%d",pop());printf("%d",pop());push(9);printf("%d",pop());printf("%d",pop());printf(" %d",top);return 0;}`,out:'4392 1'});
nat(2,3,'count','The function checks the brackets with a stack. For the input below, what is the largest number of elements in the stack at one time?\n\n( [ ( ) { ( ) [ ] } ] ( ( ) ) )','',4,
`Push each opening bracket and pop for each closing one. ( 1, [ 2, ( 3, ) 2, { 3, ( 4, ) 3, [ 4, ] 3, } 2, ] 1, ( 2, ( 3, ) 2, ) 1, ) 0. The largest value is 4.`,
`Counting all opening brackets. The stack size is the depth at one moment, not the total.`,
{chk:R`int main(void){const char*s="([(){()[]}](()))";int d=0,m=0;for(;*s;s++){if(*s=='('||*s=='['||*s=='{')d++;else d--;if(d>m)m=d;}printf("%d",m);return 0;}`,out:'4'});
nat(2,3,'trace','For each element, the loop finds the next larger element to the right with a stack of indexes, and adds it to sum. What number does this program print?',R`int main(void) {
    int a[] = {4, 2, 7, 3, 5, 9, 1};
    int st[7], top = -1, i, sum = 0;
    for (i = 0; i < 7; i++) {
        while (top >= 0 && a[st[top]] < a[i]) {
            sum += a[i];
            top--;
        }
        st[++top] = i;
    }
    printf("%d", sum);
    return 0;
}`,37,
`The next larger elements are: 4 gets 7, 2 gets 7, 7 gets 9, 3 gets 5, 5 gets 9. 9 and 1 have none. The sum is 7 + 7 + 9 + 5 + 9 = 37.`,
`Thinking that it is O(n^2) because of the inner loop. Each index is pushed once and popped at most once, so it is O(n).`);
msq(1,1,'stmt','Which tasks normally use a stack?','',['*Function calls and returns','*Evaluating a postfix expression','*Depth first search of a graph','Breadth first search of a graph'],
`Each function call adds a frame to the call stack. Postfix evaluation keeps its operands on a stack. DFS uses a stack, often the call stack by recursion. BFS uses a queue.`,
`Mixing DFS and BFS. Depth uses a stack, breadth uses a queue.`,{none:'Standard textbook facts.'});

T('queue');
nat(1,1,'trace','A circular queue uses an array of size 8 with indexes 0 to 7. front is the index of the first element and rear is the index of the last element. front = 6 and rear = 2. How many elements are in the queue?','',5,
`Count = (rear - front + size) mod size + 1 = (2 - 6 + 8) mod 8 + 1 = 5. The used places are 6, 7, 0, 1, 2.`,
`Answering 4. When rear is the last element itself, add 1. If rear is the next free place, do not add 1.`,
{chk:R`int main(void){int f=6,r=2,c=1;while(f!=r){f=(f+1)%8;c++;}printf("%d",c);return 0;}`,out:'5'});
mcq(1,2,'blank','A circular queue uses an array of size n. front is the index of the first element, and rear is the index of the next free place. One place always stays empty. Which conditions mean "full" and "empty"?','',[
'full: (rear + 1) % n == front, empty: front == rear','full: front == rear, empty: (rear + 1) % n == front','full: rear == n - 1, empty: front == 0','full: (front + 1) % n == rear, empty: front == rear'],
`At the start front == rear, so this means empty. If all n places were used, front == rear would also be true, and we could not see the difference. So one place stays empty, and the queue is full when the next step of rear would reach front.`,
`Choosing rear == n - 1. In a circular queue, rear goes back to 0.`,
{chk:R`int main(void){int n=5,f=3,r=3,c=0;while((r+1)%n!=f){r=(r+1)%n;c++;}printf("%d ",c);while(f!=r){f=(f+1)%n;c--;}printf("%d",c);return 0;}`,out:'4 0'});
mcq(2,2,'trace','A queue is built from two stacks, S1 and S2. Enqueue pushes on S1. Dequeue pops from S2. If S2 is empty, all elements first move from S1 to S2. These operations run: enqueue 1, 2, 3, dequeue, enqueue 4, 5, dequeue. What is in the stacks now, from top to bottom?','',[
'S1: 5 4, S2: 3','S1: 5 4 3, S2: empty','S1: empty, S2: 3 4 5','S1: 4 5, S2: 3'],
`After 1, 2, 3, the first dequeue moves all to S2 (top is 1) and pops 1. S2 has 2, 3. Then 4 and 5 go to S1, with 5 on top. The second dequeue pops 2 from S2, because S2 is not empty.`,
`Moving elements in every dequeue. They move only when S2 is empty.`,
{chk:R`int a[9],b[9],x,y;void e(int v){a[x++]=v;}int d(void){if(!y)while(x)b[y++]=a[--x];return b[--y];}
int main(void){e(1);e(2);e(3);d();e(4);e(5);d();printf("S1:");while(x)printf(" %d",a[--x]);printf(", S2:");while(y)printf(" %d",b[--y]);return 0;}`});
nat(2,3,'count','The queue from two stacks is used again: enqueue pushes on S1, dequeue pops from S2, and all elements move from S1 to S2 only when S2 is empty. The queue is empty at the start. 10 enqueues are followed by 10 dequeues. How many push and pop operations on the two stacks happen in total?','',40,
`Each element is pushed on S1, popped from S1, pushed on S2 and popped from S2. That is 4 operations for each element: 10 x 4 = 40. So the average cost for each queue operation is constant.`,
`Counting a new move for each dequeue. All elements move together, one time.`,
{chk:R`int a[20],b[20],x,y,c;void e(int v){a[x++]=v;c++;}int d(void){if(!y)while(x){b[y++]=a[--x];c+=2;}c++;return b[--y];}
int main(void){int i;for(i=0;i<10;i++)e(i);for(i=0;i<10;i++)d();printf("%d",c);return 0;}`,out:'40'});
mcq(2,2,'out','',R`int q[4], front = 0, count = 0;
void enq(int x) {
    if (count == 4) return;
    q[(front + count) % 4] = x;
    count++;
}
int deq(void) {
    int x = q[front];
    front = (front + 1) % 4;
    count--;
    return x;
}
int main(void) {
    int i;
    for (i = 1; i <= 5; i++) enq(i);
    deq(); deq();
    enq(6);
    enq(7);
    for (i = 0; i < 4; i++) printf("%d", q[i]);
    return 0;
}`,['6734','3467','1234','6745'],
`enq(5) is ignored because the queue is full, so q = 1 2 3 4. Two dequeues move front to 2. enq(6) goes to (2 + 2) % 4 = 0 and enq(7) goes to (2 + 3) % 4 = 1. The array is 6 7 3 4.`,
`Printing the queue order 3 4 6 7. The loop prints the array from index 0.`);
mcq(2,2,'func','S is an empty stack and Q is a queue. What does this C-like code do to Q?',R`void f(Queue *Q) {
    int x;
    if (isEmpty(Q)) return;
    x = dequeue(Q);
    f(Q);
    enqueue(Q, x);
}`,['It reverses Q','Q does not change','It moves the first element to the end','It makes Q empty'],
`The function takes out the first element and keeps it in x until the inner call is finished. The elements go back on the way up, and the last element goes back first. So the order is reversed. The call stack works as the extra stack.`,
`Thinking that dequeue and enqueue cancel each other. The recursive call between them changes the order.`,
{chk:R`typedef struct{int a[50],f,r;}Queue;int isEmpty(Queue*q){return q->f==q->r;}int dequeue(Queue*q){return q->a[q->f++];}void enqueue(Queue*q,int x){q->a[q->r++]=x;}
@@
int main(void){static Queue q;int i;for(i=1;i<5;i++)enqueue(&q,i);f(&q);while(!isEmpty(&q))printf("%d",dequeue(&q));return 0;}`,out:'4321'});
nat(2,3,'trace','A queue Q contains 1, 2, 3, 4, 5, 6, 7 with 1 at the front. The loop below runs. Which number is printed?',R`while (size(Q) > 1) {
    enqueue(Q, dequeue(Q));
    dequeue(Q);
}
printf("%d", dequeue(Q));`,7,
`Each round moves one number to the end and removes the next one. Removed: 2, 4, 6. The queue is now 7, 1, 3, 5. 7 moves and 1 is removed: 3, 5, 7. 3 moves and 5 is removed: 7, 3. 7 moves and 3 is removed. 7 is left.`,
`Starting again from the front after each full round. The queue just continues. This is the Josephus problem with step 2.`,
{chk:R`int a[99],f,r;
#define Q 0
#define size(q) (r-f)
#define enqueue(q,x) enq(x)
#define dequeue(q) (a[f++])
void enq(int x){a[r++]=x;}
int main(void){int i;for(i=1;i<8;i++)enq(i);
@@
return 0;}`,out:'7'});
msq(1,2,'stmt','Which statements about queues are TRUE?','',['*A queue is first in, first out.','*A singly linked list with a head pointer and a tail pointer gives O(1) enqueue and O(1) dequeue.','*A deque allows insert and delete at both ends.','A queue in a normal (not circular) array can always use all free places again.'],
`With a linked list, enqueue at the tail and dequeue at the head. In a normal array queue, the places before front are free but cannot be used again. A circular queue solves this problem.`,
`Doing the operations at the wrong ends. Deleting at the tail of a singly linked list needs O(n).`,{none:'Standard textbook facts.'});

T('list');
mcq(2,2,'func','What does this function do to the list?',NODE+R`
struct node *f(struct node *h) {
    struct node *p = NULL, *q;
    while (h) {
        q = h->next;
        h->next = p;
        p = h;
        h = q;
    }
    return p;
}`,['It reverses the list','It returns a copy of the list','It deletes the last node','It returns the last node and does not change the list'],
`q saves the rest of the list. h->next = p turns the link around. Then p and h move one step. At the end, p points to the old last node, which is the new first node.`,
`Forgetting why q is needed. Without it, the rest of the list is lost after h->next = p.`,
{chk:LIST+R`int main(void){show(f(mk(4)));return 0;}`,out:'4 3 2 1'});
mcq(2,2,'trace','The list is 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7. The function is called with its first node. What is the list after the call?',NODE+R`
void f(struct node *p) {
    while (p && p->next) {
        int t = p->data;
        p->data = p->next->data;
        p->next->data = t;
        p = p->next->next;
    }
}`,['2 1 4 3 6 5 7','7 6 5 4 3 2 1','2 3 4 5 6 7 1','1 3 2 5 4 7 6'],
`The function swaps the data of two neighbours and then jumps two nodes. The pairs are (1,2), (3,4), (5,6). The node 7 has no partner, so it stays.`,
`Moving by one node. p = p->next->next jumps over the pair.`,
{chk:LIST+R`int main(void){struct node*h=mk(7);f(h);show(h);return 0;}`});
mcq(2,2,'func','The list has n >= 1 nodes. Which node does this function return?',NODE+R`
struct node *f(struct node *h) {
    struct node *s = h, *q = h;
    while (q->next && q->next->next) {
        s = s->next;
        q = q->next->next;
    }
    return s;
}`,['The middle node (the first of the two middle nodes if n is even)','The middle node (the second of the two middle nodes if n is even)','The last node','The node before the last node'],
`q moves two steps while s moves one step. When q is at the end, s is in the middle. For n = 4: q goes 1, 3 and stops. s is at node 2, the first of the middle nodes 2 and 3.`,
`Not testing an even n. The version with while (q && q->next) returns the second middle node.`,
{chk:LIST+R`int main(void){printf("%d %d %d",f(mk(1))->data,f(mk(4))->data,f(mk(5))->data);return 0;}`,out:'1 2 3'});
mcq(1,2,'blank','p points to a node of a singly linked list. A new node q must be inserted directly after p. Which statements are correct?','',['q->next = p->next; p->next = q;','p->next = q; q->next = p->next;','q->next = p; p->next = q;','p = q; q->next = p->next;'],
`First connect the new node to the rest of the list, and then connect p to the new node. No link is lost.`,
`Changing the order. After p->next = q, the statement q->next = p->next makes q point to itself.`,
{chk:H+NODE+R`
int main(void){struct node c={3,0},a={1,&c},b={2,0},*p=&a,*q=&b;q->next=p->next;p->next=q;for(p=&a;p;p=p->next)printf("%d",p->data);return 0;}`,out:'123'});
mcq(2,2,'out','The list is 1 -> 2 -> 3 -> 4 -> 5. What does f(head) print?',NODE+R`
void f(struct node *p) {
    if (p == NULL) return;
    printf("%d ", p->data);
    if (p->next) f(p->next->next);
    printf("%d ", p->data);
}`,['1 3 5 5 3 1','1 3 5 1 3 5','1 2 3 3 2 1','1 3 5'],
`The recursion jumps two nodes: 1, 3, 5. At 5 there is no next node, so 5 is printed two times. Then 3 and 1 are printed on the way back.`,
`Forgetting the second printf. It runs after the inner call returns.`,
{chk:LIST+R`int main(void){f(mk(5));return 0;}`});
nat(2,2,'out','The list is 1 -> 2 -> 3 -> 4 -> 5 -> 6. What number does f(head) return?',NODE+R`
int f(struct node *p) {
    if (p == NULL) return 0;
    if (p->data % 2) return p->data + f(p->next);
    return f(p->next) * 2;
}`,27,
`Go from the end. f(6) = 0 x 2 = 0. f(5) = 5 + 0 = 5. f(4) = 5 x 2 = 10. f(3) = 3 + 10 = 13. f(2) = 13 x 2 = 26. f(1) = 1 + 26 = 27.`,
`Doubling the data of the even nodes. The even nodes double the result of the rest of the list.`,
{chk:LIST+R`int main(void){printf("%d",f(mk(6)));return 0;}`,out:'27'});
msq(2,2,'stmt','A singly linked list has n nodes. Only a pointer to the first node (head) and a pointer to the last node (tail) are kept. Which operations need only O(1) time?','',['*Insert a node before the first node','*Insert a node after the last node','*Delete the first node','Delete the last node'],
`The first three change only links that we can reach directly. To delete the last node, the node before it must become the new tail. A singly linked list has no link back, so we must walk from the head: O(n).`,
`Thinking that the tail pointer makes both operations at the end fast. It helps only the insert.`,{none:'Follows from the links of the list.'});
nat(2,3,'count','A list has a loop: 3 nodes come before the loop, and the loop has 5 nodes. slow and fast both start at the first node. In each step slow moves 1 node and fast moves 2 nodes. After how many steps do they meet for the first time?','',5,
`They can meet only inside the loop, so the number of steps k must be at least 3. fast is k nodes ahead of slow, so k must be a multiple of the loop length 5. The smallest such k is 5.`,
`Counting the start as a meeting, or adding 3 + 5 = 8.`,
{chk:R`int main(void){int n[8]={1,2,3,4,5,6,7,3},s=0,f=0,k=0;do{s=n[s];f=n[n[f]];k++;}while(s!=f);printf("%d",k);return 0;}`,out:'5'});
mcq(1,2,'blank','p points to a node inside a doubly linked list. It is not the first and not the last node. Which statements remove it from the list?','',['p->prev->next = p->next; p->next->prev = p->prev;','p->prev = p->next; p->next = p->prev;','p->next->next = p->prev; p->prev->prev = p->next;','p->prev->next = p->prev; p->next->prev = p->next;'],
`The node before p must point forward to the node after p. The node after p must point back to the node before p. This needs O(1) time.`,
`Changing the links of p itself. The links of the two neighbours must change.`,
{chk:R`struct d{int v;struct d*prev,*next;};
int main(void){struct d a={1,0,0},b={2,0,0},c={3,0,0},*p=&b;a.next=&b;b.prev=&a;b.next=&c;c.prev=&b;p->prev->next=p->next;p->next->prev=p->prev;printf("%d%d",a.next->v,c.prev->v);return 0;}`,out:'31'});
mcq(2,3,'func','a and b are two sorted lists. What does this function return?',NODE+R`
struct node *f(struct node *a, struct node *b) {
    if (!a) return b;
    if (!b) return a;
    if (a->data <= b->data) {
        a->next = f(a->next, b);
        return a;
    }
    b->next = f(a, b->next);
    return b;
}`,['One sorted list with all nodes of a and b','A list with the values that are in both lists','List b connected to the end of list a','One list that takes nodes from a and b in turns'],
`The smaller first node becomes the head, and the function builds the rest in the same way. No new nodes are created. This is the merge step of merge sort on lists.`,
`Choosing "in turns". That happens only for special data. Test with 1, 2, 9 and 3, 4.`,
{chk:LIST+R`int main(void){struct node*a=mk(3),*b=mk(2);a->next->next->data=9;b->data=3;b->next->data=4;show(f(a,b));return 0;}`,out:'1 2 3 4 9'});

T('tree');
const T7='        1\n      /   \\\n     2     3\n    / \\     \\\n   4   5     6\n      /\n     7';
mcq(1,1,'trace','What is the postorder traversal of this tree?',T7,['4 7 5 2 6 3 1','4 2 7 5 1 3 6','1 2 4 5 7 3 6','4 5 7 2 6 3 1'],
`Postorder visits the left subtree, the right subtree, and then the node. Left of 1: 4, then 5 with its child 7 first (7 5), then 2. Right of 1: 6, then 3. The root is last.`,
`Printing 5 before 7. A child always comes before its parent in postorder.`,
{lang:'text',chk:TREE.replace('@@',TN)+R`int main(void){post(nn(1,nn(2,nn(4,0,0),nn(5,nn(7,0,0),0)),nn(3,0,nn(6,0,0))));return 0;}`});
mcq(2,2,'trace','A binary tree has these traversals. What is its postorder traversal?\n\nPreorder: A B D E G C F\nInorder: D B G E A C F','',['D G E B F C A','G D E B F C A','D E G B F C A','D G E B C F A'],
`The first letter in preorder is the root: A. In the inorder, D B G E is on the left and C F is on the right. The left root is B with D on the left and G E on the right. There E is the root and G is its left child. On the right, C is the root and F is its right child. Postorder: D G E B F C A.`,
`Placing G as the right child of E. In the inorder G comes before E, so it is on the left.`,
{chk:H+R`void b(const char*p,const char*i,int n){int k;if(n<=0)return;k=(int)(strchr(i,*p)-i);b(p+1,i,k);b(p+k+1,i+k+1,n-k-1);printf("%c ",*p);}
int main(void){b("ABDEGCF","DBGEACF",7);return 0;}`});
mcq(2,2,'func','What does this function return for the root of a binary tree?',TN+R`
int f(struct node *t) {
    if (t == NULL) return 0;
    if (t->left == NULL && t->right == NULL) return 1;
    return f(t->left) + f(t->right);
}`,['The number of leaves','The number of nodes','The height of the tree','The number of nodes with two children'],
`A node without children returns 1. All other nodes only add the results of their children, so they do not count themselves. So only leaves are counted.`,
`Choosing the number of nodes. That needs + 1 in the last line.`,
{chk:TREE+R`int main(void){printf("%d",f(nn(1,nn(2,nn(4,0,0),nn(5,nn(7,0,0),0)),nn(3,0,nn(6,0,0)))));return 0;}`,out:'3'});
nat(1,2,'count','A binary tree has 20 leaves. How many nodes with exactly two children does it have?','',19,
`In every non-empty binary tree, the number of leaves is the number of nodes with two children plus 1. So n2 = 20 - 1 = 19. Nodes with one child do not change this rule.`,
`Thinking that you need the total number of nodes. The rule does not depend on it.`,
{chk:H+R`struct n{struct n*c[2];};int L,D;void w(struct n*t){int k=!!t->c[0]+!!t->c[1];if(k==0)L++;if(k==2)D++;if(t->c[0])w(t->c[0]);if(t->c[1])w(t->c[1]);}
int main(void){int i,ok=1,two=-1;for(i=0;i<3000;i++){struct n*r=calloc(1,sizeof*r);int j,m=5+rand()%60;for(j=1;j<m;j++){struct n*p=r;for(;;){int s=rand()%2;if(!p->c[s]){p->c[s]=calloc(1,sizeof*r);break;}p=p->c[s];}}L=D=0;w(r);if(L!=D+1)ok=0;if(L==20)two=D;}printf("%d %d",ok,two);return 0;}`,out:'1 19',noasan:1});
nat(2,2,'count','A node is at level 0 if it is the root. The height is the number of edges on the longest path from the root to a leaf. What is the smallest possible height of a binary tree with 100 nodes?','',6,
`A tree of height h has at most 2^(h+1) - 1 nodes. Height 5 gives at most 63 nodes, and height 6 gives at most 127. So the smallest height is 6.`,
`Answering 7. Check how the question defines height: 6 edges, but 7 levels.`,
{chk:R`int main(void){int h=0;while((2<<h)-1<100)h++;printf("%d",h);return 0;}`,out:'6'});
nat(2,2,'count','How many different binary tree shapes are possible with 5 nodes? The nodes have no labels.','',42,
`The number is the Catalan number: 1, 1, 2, 5, 14, 42 for n = 0 to 5. The recurrence chooses the size of the left subtree: T(n) = sum of T(i) x T(n-1-i).`,
`Multiplying by 5!. That is only for nodes with labels.`,
{chk:R`int t(int n){int i,s=0;if(!n)return 1;for(i=0;i<n;i++)s+=t(i)*t(n-1-i);return s;}int main(void){printf("%d",t(5));return 0;}`,out:'42'});
mcq(2,3,'func','What does this function do to a binary tree?',TN+R`
void f(struct node *t) {
    struct node *x;
    if (t == NULL) return;
    f(t->left);
    f(t->right);
    x = t->left;
    t->left = t->right;
    t->right = x;
}`,['It makes the mirror image of the tree','It swaps only the children of the root','It deletes all leaves','The tree does not change, because every swap is done twice'],
`The function runs for every node and swaps its two children. So left and right are exchanged on every level. If the tree was a BST, its inorder is now in decreasing order.`,
`Thinking that only the root changes. The recursive calls do the same for every node.`,
{chk:TREE+R`int main(void){struct node*r=nn(4,nn(2,nn(1,0,0),nn(3,0,0)),nn(6,0,nn(7,0,0)));f(r);in(r);printf("| ");pre(r);return 0;}`,out:'7 6 4 3 2 1 | 4 6 7 2 3 1'});
nat(2,3,'out','What number does f(root) return for this tree?\n\n        5\n      /   \\\n     3     8\n    / \\     \\\n   1   4     9',TN+R`
int f(struct node *t) {
    int a, b;
    if (t == NULL) return 0;
    a = f(t->left);
    b = f(t->right);
    return t->data + (a > b ? a : b);
}`,22,
`Each node returns its own value plus the better of its two subtrees. This is the largest sum on a path from the node down to a leaf. The left side gives 3 + 4 = 7. The right side gives 8 + 9 = 17. 5 + 17 = 22.`,
`Adding all nodes (30). Only the better side is used at each node.`,
{chk:TREE+R`int main(void){printf("%d",f(nn(5,nn(3,nn(1,0,0),nn(4,0,0)),nn(8,0,nn(9,0,0)))));return 0;}`,out:'22'});
msq(2,2,'stmt','Which pairs of traversals are always enough to build one unique binary tree? All values are different.','',['*Inorder and preorder','*Inorder and postorder','*Inorder and level order','Preorder and postorder'],
`Preorder, postorder and level order tell us the root. Inorder tells us what is left and right of the root. Without inorder, a node with one child is not clear: preorder A B and postorder B A fit both a left child and a right child.`,
`Accepting any two traversals. Preorder and postorder are enough only for full binary trees, where each node has 0 or 2 children.`,{none:'Standard textbook result, with the counterexample in the explanation.'});
nat(1,1,'count','In a full 3-ary tree, each internal node has exactly 3 children. The tree has 10 internal nodes. How many leaves does it have?','',21,
`Total nodes = 3 x 10 + 1 = 31, because every node except the root is a child of an internal node. Leaves = 31 - 10 = 21. The general rule is L = (m - 1) x I + 1.`,
`Using the rule for binary trees. That would give 11.`,
{chk:R`int main(void){int i,l=1;for(i=0;i<10;i++)l+=2;printf("%d",l);return 0;}`,out:'21'});

T('bst');
const BC=TREE.replace('@@',TN);
mcq(1,1,'trace','The keys 50, 30, 70, 20, 40, 60, 35 are inserted into an empty binary search tree in this order. What is the preorder traversal?','',['50 30 20 40 35 70 60','50 30 40 35 20 70 60','20 30 35 40 50 60 70','50 30 20 35 40 70 60'],
`50 is the root. 30 goes left and 70 goes right. 20 and 40 are the children of 30. 60 is the left child of 70. 35 goes to 30, then 40, and becomes its left child. Preorder: node, left, right.`,
`Giving the sorted order. That is the inorder traversal.`,
{chk:BC+R`int main(void){int a[]={50,30,70,20,40,60,35},i;struct node*r=0;for(i=0;i<7;i++)r=ins(r,a[i]);pre(r);return 0;}`});
mcq(2,2,'trace','The preorder traversal of a binary search tree is 30, 20, 10, 15, 25, 23, 39, 35, 42. What is its postorder traversal?','',['15 10 23 25 20 35 42 39 30','10 15 23 25 20 35 42 39 30','15 10 25 23 20 42 35 39 30','10 15 20 23 25 35 39 42 30'],
`For a BST, the inorder is the sorted order, so one more traversal is enough. 30 is the root. 20 10 15 25 23 is on the left and 39 35 42 on the right. 15 is the right child of 10, and 23 is the left child of 25. Postorder: 15 10 23 25 20 35 42 39 30.`,
`Writing 10 before 15. 15 is a child of 10, so it comes first in postorder.`,
{chk:BC+R`int main(void){int a[]={30,20,10,15,25,23,39,35,42},i;struct node*r=0;for(i=0;i<9;i++)r=ins(r,a[i]);post(r);return 0;}`});
msq(2,2,'trace','We search for the key 55 in a binary search tree with numbers between 1 and 100. Which sequences of keys can be the search path?','',['*10, 75, 64, 43, 60, 57, 55','*90, 12, 68, 34, 62, 45, 55','9, 85, 47, 68, 43, 57, 55','79, 14, 72, 56, 16, 53, 57, 55'],
`Keep a range that gets smaller with each step. In 9, 85, 47, 68, 43: after 47 we go right, so all later keys must be larger than 47. 43 is not possible. In 79, 14, 72, 56, 16, 53, 57: after 56 we go left, so 57 is not possible.`,
`Checking only two neighbours in the sequence. Each key must fit all earlier keys.`,
{chk:R`int ok(const int*a,int n){int i,l=0,h=101;for(i=0;i<n;i++){if(a[i]<=l||a[i]>=h)return 0;if(a[i]<55)l=a[i];else if(a[i]>55)h=a[i];}return a[n-1]==55;}
int main(void){int a[]={10,75,64,43,60,57,55},b[]={90,12,68,34,62,45,55},c[]={9,85,47,68,43,57,55},d[]={79,14,72,56,16,53,57,55};printf("%d%d%d%d",ok(a,7),ok(b,7),ok(c,7),ok(d,8));return 0;}`,bits:1});
nat(2,2,'count','How many different binary search trees can be made with the keys 1, 2, 3, 4?','',14,
`If key i is the root, i - 1 keys go left and n - i keys go right. The number is the Catalan number: C(4) = 14. In detail: 5 + 2 + 2 + 5 = 14.`,
`Answering 4! = 24. Different insert orders can give the same tree.`,
{chk:R`int t(int n){int i,s=0;if(!n)return 1;for(i=0;i<n;i++)s+=t(i)*t(n-1-i);return s;}int main(void){printf("%d",t(4));return 0;}`,out:'14'});
nat(2,3,'count','In how many orders can the keys 1 to 7 be inserted into an empty binary search tree so that the tree has height 2? The height counts edges.','',80,
`7 nodes with height 2 give only the perfect tree. The root 4 must be first. The left part {2, 1, 3} and the right part {6, 5, 7} have 3 keys each. We can mix them in C(6, 3) = 20 ways. In each part the root comes first and the other two can be in 2 orders. 20 x 2 x 2 = 80.`,
`Forgetting to mix the two sides. Keys from the left and right sides can be inserted in turns.`,
{chk:R`int cnt,p[7],u[8];int hgt(void){int l[8]={0},r[8]={0},d[8]={0},i,m=0;for(i=1;i<7;i++){int c=p[0],k=p[i],e=1;for(;;){int*q=k<c?&l[c]:&r[c];if(!*q){*q=k;break;}c=*q;e++;}d[k]=e;if(e>m)m=e;}return m;}
void g(int i){int k;if(i==7){if(hgt()==2)cnt++;return;}for(k=1;k<8;k++)if(!u[k]){u[k]=1;p[i]=k;g(i+1);u[k]=0;}}
int main(void){g(0);printf("%d",cnt);return 0;}`,out:'80'});
mcq(1,2,'trace','A binary search tree is built from the keys 50, 30, 70, 60, 80, 65 in this order. Then 50 is deleted and replaced by its inorder successor. What is the preorder traversal now?','',['60 30 70 65 80','70 30 60 65 80','30 70 60 65 80','60 30 65 70 80'],
`The inorder successor is the smallest key in the right subtree: 60. It takes the place of 50. The old node 60 had one right child, 65, which moves up and becomes the left child of 70.`,
`Losing the child of the successor. The successor never has a left child, but it can have a right child.`,
{chk:BC+R`struct node*del(struct node*t,int k){if(!t)return t;if(k<t->data)t->left=del(t->left,k);else if(k>t->data)t->right=del(t->right,k);else{struct node*s;if(!t->left)return t->right;if(!t->right)return t->left;s=t->right;while(s->left)s=s->left;t->data=s->data;t->right=del(t->right,s->data);}return t;}
int main(void){int a[]={50,30,70,60,80,65},i;struct node*r=0;for(i=0;i<6;i++)r=ins(r,a[i]);pre(del(r,50));return 0;}`});
mcq(2,2,'func','t is the root of a binary search tree with different keys. What does this function return?',TN+R`
int f(struct node *t, int a, int b) {
    if (t == NULL) return 0;
    if (t->data < a) return f(t->right, a, b);
    if (t->data > b) return f(t->left, a, b);
    return 1 + f(t->left, a, b) + f(t->right, a, b);
}`,['The number of keys k with a <= k <= b','The sum of the keys between a and b','The number of nodes on the path from a to b','The number of keys k with k < a or k > b'],
`If the key is smaller than a, all keys on its left are also too small, so only the right side is searched. In the same way for b. A key in the range counts 1. The function jumps over parts that cannot help.`,
`Choosing the sum. The function adds 1, not t->data.`,
{chk:TREE+R`int main(void){int i,a[]={50,30,70,20,40,60,80};struct node*r=0;for(i=0;i<7;i++)r=ins(r,a[i]);printf("%d %d",f(r,30,60),f(r,81,99));return 0;}`,out:'4 0'});
mcq(2,3,'func','What does f(root, k) print if t is the root of a binary search tree with at least k nodes? The global variable c starts at 0.',TN+R`
int c = 0;
void f(struct node *t, int k) {
    if (t == NULL || c >= k) return;
    f(t->right, k);
    if (++c == k) {
        printf("%d", t->data);
        return;
    }
    f(t->left, k);
}`,['The k-th largest key','The k-th smallest key','The key at level k','All keys that are larger than k'],
`The order is right, node, left. For a BST this gives the keys from the largest to the smallest. c counts the visited nodes, so the k-th one is the k-th largest.`,
`Choosing "smallest" by habit. Look which side is visited first.`,
{chk:TREE+R`int main(void){int i,a[]={50,30,70,20,40,60,80};struct node*r=0;for(i=0;i<7;i++)r=ins(r,a[i]);f(r,3);printf(" ");c=0;f(r,7);printf(" ");c=0;f(r,1);return 0;}`,out:'60 20 80'});
msq(1,1,'stmt','A binary search tree has n different keys. Which statements are TRUE?','',['*The inorder traversal gives the keys in increasing order.','*The worst case time for a search is O(n).','*The smallest key has no left child.','Inserting the keys in sorted order gives a balanced tree.'],
`Sorted input gives a chain, where each node has only a right child. Then the height is n - 1 and a search needs O(n). The smallest key cannot have a left child, because that child would be smaller.`,
`Saying that a BST search is always O(log n). That is true only when the tree is balanced.`,{none:'Standard textbook facts.'});

T('heap');
const HP=R`int a[64],n;void sw(int i,int j){int t=a[i];a[i]=a[j];a[j]=t;}
void up(int i){while(i&&a[(i-1)/2]<a[i]){sw(i,(i-1)/2);i=(i-1)/2;}}
void dn(int i){for(;;){int m=i,l=2*i+1;if(l<n&&a[l]>a[m])m=l;if(l+1<n&&a[l+1]>a[m])m=l+1;if(m==i)return;sw(i,m);i=m;}}
void show(void){int i;for(i=0;i<n;i++)printf("%d ",a[i]);}
`;
msq(2,1,'trace','Which arrays are binary max-heaps? The root is at index 0.','',['*25, 14, 16, 13, 10, 8, 12','*90, 40, 80, 10, 30, 70','25, 12, 16, 13, 10, 8, 14','16, 14, 10, 8, 7, 9, 3, 2, 4, 15'],
`The children of index i are at 2i + 1 and 2i + 2, and each parent must be at least as large as its children. In the third array, 12 has the child 13. In the fourth array, index 9 holds 15, and its parent at index 4 is 7.`,
`Expecting the array to be sorted. A heap only compares parents with their children.`,
{chk:R`int ok(const int*a,int n){int i;for(i=1;i<n;i++)if(a[(i-1)/2]<a[i])return 0;return 1;}
int main(void){int a[]={25,14,16,13,10,8,12},b[]={90,40,80,10,30,70},c[]={25,12,16,13,10,8,14},d[]={16,14,10,8,7,9,3,2,4,15};printf("%d%d%d%d",ok(a,7),ok(b,6),ok(c,7),ok(d,10));return 0;}`,bits:1});
mcq(2,2,'trace','The build-heap algorithm (heapify from the last parent up to the root) runs on the array 4, 1, 3, 2, 16, 9, 10. What is the max-heap?','',['16 4 10 2 1 9 3','16 10 9 4 3 2 1','16 4 10 1 2 9 3','16 4 9 2 1 3 10'],
`The last parent is index 2: 3 has the children 9 and 10, so 10 moves up. Index 1: 1 has the children 2 and 16, so 16 moves up. Index 0: 4 has the children 16 and 10, so 16 moves up. Now 4 is at index 1 with the children 2 and 1, so it stays.`,
`Inserting the elements one by one. That can give a different heap.`,
{chk:HP+R`int main(void){int b[]={4,1,3,2,16,9,10},i;n=7;for(i=0;i<7;i++)a[i]=b[i];for(i=2;i>=0;i--)dn(i);show();return 0;}`});
mcq(2,2,'trace','A max-heap is stored as 50, 30, 40, 10, 20, 35. The largest element is deleted. What is the array after the heap is repaired?','',['40 30 35 10 20','40 35 30 10 20','40 30 20 10 35','35 30 40 10 20'],
`The last element, 35, moves to the root. The children are 30 and 40. The larger child, 40, moves up. 35 is now at index 2, and it has no children. The result is 40 30 35 10 20.`,
`Moving 40 up into the root and leaving a gap. The last element always fills the root first.`,
{chk:HP+R`int main(void){int b[]={50,30,40,10,20,35},i;n=6;for(i=0;i<6;i++)a[i]=b[i];a[0]=a[--n];dn(0);show();return 0;}`});
nat(1,2,'count','The element 95 is inserted into the max-heap 90, 70, 80, 30, 60, 75, 20. How many swaps are needed?','',3,
`95 goes to index 7. Its parent is index 3 (30): swap. Then index 1 (70): swap. Then index 0 (90): swap. That is 3 swaps, the full height of the tree.`,
`Counting levels wrongly. The parent of index i is (i - 1) / 2, so 7, 3, 1, 0.`,
{chk:R`int main(void){int a[]={90,70,80,30,60,75,20,95},i=7,c=0;while(i&&a[(i-1)/2]<a[i]){int p=(i-1)/2,t=a[p];a[p]=a[i];a[i]=t;i=p;c++;}printf("%d",c);return 0;}`,out:'3'});
nat(2,3,'count','How many different max-heaps can be made with the numbers 1 to 7?','',80,
`7 must be the root. The left and right subtrees have 3 nodes each. Choose 3 of the other 6 numbers for the left: C(6, 3) = 20. A 3-node heap has a fixed root and 2 orders for the children. 20 x 2 x 2 = 80.`,
`Forgetting that the two children of a node can change places.`,
{chk:R`int c,p[7],u[8];void g(int i){int k;if(i==7){c++;return;}for(k=1;k<8;k++)if(!u[k]&&(!i||p[(i-1)/2]>k)){u[k]=1;p[i]=k;g(i+1);u[k]=0;}}
int main(void){g(0);printf("%d",c);return 0;}`,out:'80'});
mcq(1,2,'stmt','What is the worst case time to build a binary heap from an unsorted array of n elements with the bottom-up method?','',['O(n)','O(n log n)','O(log n)','O(n^2)'],
`Most nodes are near the bottom and move only a few levels. The total work is the sum of n / 2^(h+1) x h over all heights h, which is at most a constant times n.`,
`Answering O(n log n). That is the worst case when you insert the elements one by one, starting from an empty heap.`,{none:'Standard textbook result.'});
msq(2,2,'stmt','A max-heap has n different elements in an array. Which statements are TRUE?','',['*The smallest element is always in a leaf.','*Finding the smallest element needs O(n) time in the worst case.','*The second largest element is a child of the root (for n >= 2).','Searching for any given key needs O(log n) time.'],
`A node with a child is larger than that child, so the smallest element has no child. There are about n / 2 leaves, so finding it needs O(n). Only the root is larger than the second largest element, so the root must be its parent. A heap has no order between left and right, so a search is O(n).`,
`Using the search rule of a BST. In a heap, you do not know which side to take.`,{none:'Follows from the heap property.'});
nat(2,3,'trace','A max-heap has 31 different elements. The root is at level 0. What is the largest number of the level at which the 4th largest element can be?','',3,
`All ancestors of an element are larger than it. The 4th largest has only 3 larger elements, so it can have at most 3 ancestors. So it is at level 3 or higher in the tree.`,
`Answering 1 or 2 because "large elements are near the top". Think about the longest possible chain of larger parents.`,
{none:'Counting argument in the explanation. A heap with the chain 31, 30, 29, 28 shows that level 3 is possible.'});
nat(2,2,'out','What number does this program print?',R`void sift(int *a, int i, int n) {
    int c = 2 * i + 1;
    if (c >= n) return;
    if (c + 1 < n && a[c + 1] < a[c]) c++;
    if (a[c] < a[i]) {
        int t = a[c]; a[c] = a[i]; a[i] = t;
        sift(a, c, n);
    }
}
int main(void) {
    int a[] = {9, 2, 4, 7, 3, 8, 5};
    sift(a, 0, 7);
    printf("%d%d%d%d", a[0], a[1], a[3], a[4]);
    return 0;
}`,2379,
`This is a min-heap step: the smaller child moves up. 9 has the children 2 and 4, so 2 moves up. 9 is now at index 1 with the children 7 and 3, so 3 moves up. The array is 2 3 4 7 9 8 5. The printed values are a[0] = 2, a[1] = 3, a[3] = 7, a[4] = 9.`,
`Taking the larger child, as in a max-heap. Read the comparison signs first.`);

T('graph');
const G=R`int g[9][9],vis[9];`;
nat(1,1,'count','A simple undirected graph has vertices with the degrees 3, 3, 2, 2, 2, 4. How many edges does it have?','',8,
`Each edge adds 1 to the degree of two vertices. So the sum of the degrees is 2 x edges. 16 / 2 = 8.`,
`Answering 16. Divide the sum by 2.`,{chk:R`int main(void){printf("%d",(3+3+2+2+2+4)/2);return 0;}`,out:'8'});
mcq(2,2,'trace','BFS starts at vertex 0. Neighbours are visited in increasing order. In which order are the vertices visited?\n\nEdges: 0-1, 0-3, 1-2, 1-4, 3-4, 2-5, 4-5','',['0 1 3 2 4 5','0 1 2 5 4 3','0 3 1 4 2 5','0 1 2 3 4 5'],
`Use a queue. 0 adds 1 and 3. 1 adds 2 and 4. 3 adds nothing new, because 4 is already marked. 2 adds 5. The order is 0 1 3 2 4 5.`,
`Following one path to the end. That is DFS, which gives 0 1 2 5 4 3 here.`,
{chk:G+R`int main(void){int e[7][2]={{0,1},{0,3},{1,2},{1,4},{3,4},{2,5},{4,5}},q[9],f=0,r=0,i;for(i=0;i<7;i++)g[e[i][0]][e[i][1]]=g[e[i][1]][e[i][0]]=1;q[r++]=0;vis[0]=1;while(f<r){int u=q[f++];printf("%d ",u);for(i=0;i<6;i++)if(g[u][i]&&!vis[i]){vis[i]=1;q[r++]=i;}}return 0;}`});
msq(2,3,'trace','Which sequences are possible DFS orders of this graph? The start vertex and the order of the neighbours are free.\n\nEdges: a-b, a-c, b-d, c-d, d-e','',['*a b d e c','*e d c a b','a b c d e','b a d c e'],
`DFS must go to an unvisited neighbour of the current vertex, if there is one. a b d e c: from b go to d, then e, go back to d, then c. e d c a b also works. In a b c, b has the unvisited neighbour d, so jumping back to a is not allowed. In b a d, a and d are not neighbours, and c is unvisited.`,
`Accepting an order because each vertex is connected to an earlier one. DFS may go back only when the current vertex has no unvisited neighbour.`,
{chk:R`int g[5][5];int ok(const char*s){int st[9],t=0,v[5]={0},i;st[t++]=s[0]-'a';v[s[0]-'a']=1;for(i=1;i<5;i++){int x=s[i]-'a',k,any;for(;;){any=0;for(k=0;k<5;k++)if(g[st[t-1]][k]&&!v[k])any=1;if(any||t==1)break;t--;}if(!g[st[t-1]][x]||v[x])return 0;v[x]=1;st[t++]=x;}return 1;}
int main(void){int e[5][2]={{0,1},{0,2},{1,3},{2,3},{3,4}},i;for(i=0;i<5;i++)g[e[i][0]][e[i][1]]=g[e[i][1]][e[i][0]]=1;printf("%d%d%d%d",ok("abdec"),ok("edcab"),ok("abcde"),ok("badce"));return 0;}`,bits:1});
mcq(1,1,'mem','A sparse graph has V vertices and E edges. How much memory do the two usual forms need?','',['Adjacency matrix: O(V^2), adjacency list: O(V + E)','Adjacency matrix: O(V + E), adjacency list: O(V^2)','Both: O(V + E)','Adjacency matrix: O(E^2), adjacency list: O(V)'],
`A matrix has one cell for every pair of vertices, also when there is no edge. A list has one head for each vertex and one node for each edge (two for undirected graphs). So the list is better for sparse graphs.`,
`Choosing O(V) for the list and forgetting the edge nodes.`,{none:'Standard textbook result.'});
nat(2,2,'count','How many times is visit called in total for the whole graph? The first call in main is included, and all vertices can be reached.\n\nUndirected edges: 0-1, 0-2, 1-2, 1-3, 2-3',R`int g[4][4], seen[4];
void visit(int u) {
    int v;
    if (seen[u]) return;
    seen[u] = 1;
    for (v = 0; v < 4; v++)
        if (g[u][v]) visit(v);
}
/* main sets up g and calls visit(0) */`,11,
`The check for seen is inside visit. So every vertex, when it is visited the first time, calls visit for all its neighbours. That is one call for each entry of the adjacency lists: 2 x 5 = 10. The call in main gives 11.`,
`Answering 4. Only 4 calls do real work, but the others also count as calls.`,
{chk:R`int c;int g[4][4],seen[4];void visit(int u){int v;c++;if(seen[u])return;seen[u]=1;for(v=0;v<4;v++)if(g[u][v])visit(v);}
int main(void){int e[5][2]={{0,1},{0,2},{1,2},{1,3},{2,3}},i;for(i=0;i<5;i++)g[e[i][0]][e[i][1]]=g[e[i][1]][e[i][0]]=1;visit(0);printf("%d",c);return 0;}`,out:'11'});
nat(2,2,'count','How many topological orders does this directed graph have?\n\nEdges: a->b, a->c, b->d, c->d, d->e, d->f','',4,
`a must be first. b and c can be in 2 orders. Then d. e and f can be in 2 orders. 2 x 2 = 4.`,
`Counting all orders of the 6 vertices. Every edge must go from left to right.`,
{chk:R`int e[6][2]={{0,1},{0,2},{1,3},{2,3},{3,4},{3,5}},u[6],c;void t(int d){int i,j;if(d==6){c++;return;}for(i=0;i<6;i++){int ok=!u[i];for(j=0;j<6;j++)if(e[j][1]==i&&!u[e[j][0]])ok=0;if(ok){u[i]=1;t(d+1);u[i]=0;}}}
int main(void){t(0);printf("%d",c);return 0;}`,out:'4'});
nat(2,2,'count','A simple undirected graph has 10 vertices, 6 edges and no cycles. How many connected components does it have?','',4,
`A graph without cycles is a forest. A tree with k vertices has k - 1 edges. So each component loses one edge: E = V - C. C = 10 - 6 = 4.`,
`Answering 1. A connected graph with 10 vertices needs at least 9 edges.`,
{chk:R`int p[10];int f(int x){return p[x]==x?x:f(p[x]);}int main(void){int e[6][2]={{0,1},{1,2},{3,4},{3,5},{5,6},{7,8}},i,c=0;for(i=0;i<10;i++)p[i]=i;for(i=0;i<6;i++)p[f(e[i][0])]=f(e[i][1]);for(i=0;i<10;i++)c+=p[i]==i;printf("%d",c);return 0;}`,out:'4'});
mcq(2,3,'func','g is the adjacency matrix of a simple undirected graph with n vertices. What is the value that f returns?',R`int f(int n, int g[n][n]) {
    int i, j, k, c = 0;
    for (i = 0; i < n; i++)
        for (j = 0; j < i; j++)
            for (k = 0; k < j; k++)
                if (g[i][j] && g[j][k] && g[i][k]) c++;
    return c;
}`,['The number of triangles','The number of paths with 2 edges','The number of edges','3 times the number of triangles'],
`The loops choose three vertices with i > j > k, so each group of three is tested only once. The condition is true when all three edges exist. So c is the number of triangles.`,
`Choosing "3 times". That would be correct if the loops counted each triangle more than once.`,
{chk:R`@@
int main(void){int g[4][4]={{0,1,1,1},{1,0,1,1},{1,1,0,1},{1,1,1,0}},h[4][4]={{0,1,1,0},{1,0,1,0},{1,1,0,1},{0,0,1,0}};printf("%d %d",f(4,g),f(4,h));return 0;}`,out:'4 1'});
msq(2,2,'stmt','G is a connected undirected graph and all edges have weight 1. T is the BFS tree from vertex s. Which statements are TRUE?','',['*The path from s to v in T is a shortest path in G.','*An edge of G that is not in T joins two vertices whose levels differ by at most 1.','*T has V - 1 edges.','An edge of G that is not in T always joins a vertex with its ancestor in T.'],
`BFS visits the vertices level by level, so it finds shortest paths by number of edges. If the levels differed by 2 or more, BFS would have found the far vertex earlier. Every spanning tree has V - 1 edges. The last statement is true for DFS trees of undirected graphs, not for BFS trees.`,
`Mixing the properties of BFS and DFS trees. DFS has back edges to ancestors. BFS has edges on the same level or the next level.`,{none:'Standard textbook results.'});
};

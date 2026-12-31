const R = String.raw;
module.exports = ({ T, mcq, nat, msq }) => {
T('ptr');
mcq(2,2,'ptr','',R`int main(void) {
    int a[] = {10, 20, 30, 40};
    int *p = a;
    printf("%d ", *p++);
    printf("%d ", (*p)++);
    printf("%d ", *++p);
    printf("%d", a[1]);
    return 0;
}`,['10 20 30 21','10 20 30 20','20 21 30 21','10 21 30 21'],
`*p++ gives *p = 10 and then moves p to a[1]. (*p)++ gives 20 and then changes a[1] to 21. *++p first moves p to a[2] and gives 30. a[1] is now 21.`,
`Mixing "move the pointer" and "change the value". Without brackets, ++ after p works on the pointer.`);
nat(1,1,'ptr','What number does this program print?',R`int main(void) {
    int a[10];
    int *p = &a[2], *q = &a[8];
    printf("%d", (int)(q - p));
    return 0;
}`,6,
`Subtracting two pointers into the same array gives the number of elements between them, not the number of bytes. 8 - 2 = 6.`,
`Answering 24. The compiler already divides by the element size.`);
nat(2,2,'out','What number does this program print?',R`int main(void) {
    int a = 5, b = 7;
    int *p = &a, *q = &b;
    int **r = &p;
    **r = 9;
    *r = q;
    **r = **r + a;
    printf("%d", a + b + *p);
    return 0;
}`,41,
`r points to p. **r = 9 changes a to 9. *r = q makes p point to b. Then **r is b, so b = 7 + 9 = 16. *p is also b. 9 + 16 + 16 = 41.`,
`Reading *r = q as a change of a. *r is the pointer p, and **r is the int behind it.`);
mcq(1,2,'decl','What is x in this declaration?',R`int *(*x[5])(void);`,[
'An array of 5 pointers to functions that return a pointer to int','A pointer to an array of 5 functions that return int','A function that returns an array of 5 pointers to int','A pointer to a function that returns an array of 5 int pointers'],
`Start at the name. [5] is next to x, so x is an array of 5. The * makes the elements pointers. (void) means they point to functions. The int * on the left is the return type.`,
`Starting from the left. Start from the name, go right first, and then go left.`,
{chk:R`int v=3;int *f(void){return &v;}
int main(void){int *(*x[5])(void);x[4]=f;printf("%d %d",*x[4](),(int)(sizeof(x)/sizeof(x[0])));return 0;}`,out:'3 5'});
mcq(1,1,'decl','Assume a 4-byte int and 8-byte pointers. What does this program print?',R`int main(void) {
    int *p[10];
    int (*q)[10];
    printf("%d %d %d", (int)sizeof(p), (int)sizeof(q), (int)sizeof(*q));
    return 0;
}`,['80 8 40','8 80 40','80 80 4','80 8 4'],
`[] binds tighter than *. So p is an array of 10 pointers: 80 bytes. q is one pointer to an array of 10 int: 8 bytes. *q is that array: 40 bytes.`,
`Treating both declarations as the same. The brackets around *q change the meaning.`);
msq(2,2,'err','Which marked lines does the compiler reject?',R`int main(void) {
    int a = 1, b = 2;
    const int *p = &a;
    int *const q = &a;
    p = &b;     /* line 1 */
    *p = 5;     /* line 2 */
    q = &b;     /* line 3 */
    *q = 5;     /* line 4 */
    return 0;
}`,['*Line 2','*Line 3','Line 1','Line 4'],
`const int *p: the int is read-only through p, but p can move. So line 1 is fine and line 2 is an error. int *const q: the pointer is read-only, but the int is not. So line 3 is an error and line 4 is fine.`,
`Mixing the two forms. const before the * protects the value. const after the * protects the pointer.`,
{errs:1});
nat(2,3,'ptr','Assume a 4-byte int. What number does this program print?',R`int main(void) {
    int a[] = {1, 2, 3, 4, 5, 6};
    char *c = (char *)a;
    int *p = (int *)(c + 8);
    printf("%d", p[1] * 10 + p[-1]);
    return 0;
}`,42,
`c is a char pointer, so c + 8 moves 8 bytes. That is 2 ints, so p points to a[2]. p[1] is a[3] = 4 and p[-1] is a[1] = 2. 4 x 10 + 2 = 42.`,
`Moving 8 ints instead of 8 bytes. The step size depends on the pointer type.`);
mcq(2,3,'ptr','',R`int main(void) {
    int a[5] = {2, 4, 6, 8, 10};
    int *p[] = {a + 2, a, a + 4, a + 1, a + 3};
    int **pp = p;
    pp++;
    printf("%d %d ", (int)(pp - p), (int)(*pp - a));
    ++*pp;
    printf("%d ", **pp);
    ++**pp;
    printf("%d", a[1]);
    return 0;
}`,['1 0 4 5','1 0 4 4','1 1 6 7','1 0 6 5'],
`pp++ moves pp to p[1], so pp - p = 1. p[1] is a, so *pp - a = 0. ++*pp changes p[1] to a + 1, so **pp = 4. ++**pp increases a[1] to 5.`,
`Mixing the three levels. pp is a place in p, *pp is a place in a, and **pp is an int.`);
mcq(2,2,'func','What does this function do for an array a with n >= 1 elements?',R`void f(int *a, int n) {
    int *p = a, *q = a + n - 1;
    while (p < q) {
        int t = *p;
        *p++ = *q;
        *q-- = t;
    }
}`,['It reverses the array','It sorts the array','It moves the array one place to the left','It swaps only the first and last elements'],
`p starts at the first element and q at the last. Each round swaps the two values and moves both pointers toward the middle. The loop stops when they meet.`,
`Stopping after the first swap. The ++ and -- are inside the assignments, so they are easy to miss.`,
{chk:R`@@
int main(void){int a[]={3,1,4,1,5},i;f(a,5);for(i=0;i<5;i++)printf("%d",a[i]);return 0;}`,out:'51413'});
msq(1,1,'stmt','p is declared as int *p = NULL. Which statements are TRUE?','',[
'*p == 0 is true.','*free(p) is allowed and does nothing.','*Reading *p is undefined behaviour.','p points to an int with the value 0.'],
`A null pointer compares equal to 0 and points to no object. free(NULL) is defined to do nothing. Reading through a null pointer is undefined behaviour, and on most systems the program crashes.`,
`Mixing up "the pointer is null" and "the value behind it is 0".`,{none:'Rules of the C standard.'});

T('str');
mcq(1,1,'mem','What does this program print?',R`#include <stdio.h>
#include <string.h>
int main(void) {
    char s[] = "GATE\0CSE";
    printf("%d %d", (int)strlen(s), (int)sizeof(s));
    return 0;
}`,['4 9','8 9','4 5','4 8'],
`strlen counts characters up to the first '\\0': 4. sizeof gives the full array: 4 letters, the '\\0' in the middle, 3 letters and the final '\\0' that the compiler adds. That is 9.`,
`Forgetting the final '\\0', or thinking that sizeof stops at the first one.`);
mcq(2,2,'ptr','',R`int main(void) {
    char c[] = "GATE2030";
    char *p = c;
    printf("%s", p + p[3] - p[1]);
    return 0;
}`,['2030','E2030','30','GATE2030'],
`p[3] is 'E' and p[1] is 'A'. 'E' - 'A' = 4. So the argument is p + 4, and printing starts at index 4: 2030.`,
`Looking up ASCII codes. You need only the distance between the two letters.`);
mcq(1,2,'err','What is wrong with this program?',R`int main(void) {
    char a[] = "cat";
    char *p = "cat";
    a[0] = 'b';
    p[0] = 'b';
    printf("%s %s", a, p);
    return 0;
}`,['p[0] = \'b\' tries to change a string literal, which is undefined behaviour','a[0] = \'b\' tries to change a constant array','char *p = "cat" does not compile','Nothing is wrong. It prints bat bat'],
`a is an array with its own copy of the text, so it can change. p points to the string literal itself. Changing a string literal is undefined behaviour, and many systems stop the program.`,
`Treating char a[] and char *p as the same thing. One is an array, and the other is only a pointer.`,{none:'Rule of the C standard. The test run on Linux also crashed at this line.'});
mcq(2,2,'out','',R`int main(void) {
    const char *s[] = {"stack", "queue", "tree", "graph"};
    const char **p = s;
    printf("%c", **++p);
    printf("%c", *(*(p + 1) + 2));
    printf("%s", *(s + 3) + 3);
    return 0;
}`,['qeph','sree','qrph','qegraph'],
`++p moves p to "queue", so **p is 'q'. p + 1 is "tree", and index 2 of it is 'e'. s + 3 is "graph", and + 3 starts at 'p': ph. Together: qeph.`,
`Using the old p in the second line. ++p has changed it.`);
mcq(1,1,'out','',R`#include <stdio.h>
#include <string.h>
int main(void) {
    char a[] = "gate", b[] = "gate";
    if (a == b) printf("same ");
    else printf("different ");
    if (strcmp(a, b)) printf("same");
    else printf("different");
    return 0;
}`,['different different','same same','different same','same different'],
`a == b compares two addresses, and the two arrays are at different places. strcmp returns 0 when the strings are equal. 0 is false, so the else part runs and prints "different".`,
`Reading if (strcmp(a, b)) as "if they are equal". It means "if they are not equal".`);
mcq(1,1,'blank','The function copies the string s into d, with the final \'\\0\'. Which condition goes in the blank?',R`void copy(char *d, const char *s) {
    while (______)
        ;
}`,['*d++ = *s++','*d++ == *s++','*++d = *++s','(*d)++ = (*s)++'],
`*d++ = *s++ copies one character and moves both pointers. The value of an assignment is the copied character. When '\\0' is copied, the value is 0 and the loop stops, after the '\\0' is stored.`,
`Choosing == instead of =. That only compares and copies nothing.`,
{chk:R`void copy(char*d,const char*s){while((*d++=*s++));}
int main(void){char b[9]="xxxxxxxx";copy(b,"heap");printf("%s%c",b,b[5]);return 0;}`,out:'heapx'});
nat(2,2,'out','What number does this program print?',R`int f(const char *s) {
    const char *p = s;
    while (*p) p++;
    return (int)(p - s);
}
int main(void) {
    const char *t = "recursion";
    printf("%d", f(t) * 10 + f(t + 4));
    return 0;
}`,95,
`f moves p to the final '\\0' and returns the distance, so it is strlen. f("recursion") = 9. t + 4 starts at "rsion", so the length is 5. 9 x 10 + 5 = 95.`,
`Counting the '\\0'. The loop stops on it, so it is not counted.`);
mcq(2,3,'out','',R`void f(char *s) {
    if (*s == '\0') return;
    f(s + 1);
    if (*s != *(s + 1)) printf("%c", *s);
}
int main(void) {
    f("aabbbca");
    return 0;
}`,['acba','abca','acbbbaa','abc'],
`The function first goes to the end and prints on the way back, so the output is in reverse order. A character is printed only if the next one is different, so each group is printed once. Groups: aa, bbb, c, a. In reverse: a c b a.`,
`Printing from left to right. The printf is after the recursive call.`);

T('struct');
nat(2,2,'mem','Assume that int has 4 bytes, and that each type is aligned to its own size. What number does this program print?',R`struct A { char c; int i; char d; };
struct B { char c; char d; int i; };
int main(void) {
    printf("%d", (int)(sizeof(struct A) * 10 + sizeof(struct B)));
    return 0;
}`,128,
`In A, 3 empty bytes come after c so that i starts at a multiple of 4. After d, 3 more bytes make the total a multiple of 4: 12. In B, c and d are together, then 2 empty bytes, then i: 8. 12 x 10 + 8 = 128.`,
`Adding the sizes: 1 + 4 + 1 = 6. The order of the members changes the size.`);
mcq(1,2,'out','',R`struct S { int n; int a[3]; };
int main(void) {
    struct S x = {1, {2, 3, 4}};
    struct S y = x;
    y.a[1] = 9;
    y.n = 7;
    printf("%d %d %d", x.n, x.a[1], y.a[1]);
    return 0;
}`,['1 3 9','7 9 9','1 9 9','7 3 9'],
`Assigning a struct copies all members, also an array inside it. x and y are two separate objects, so changes to y do not touch x.`,
`Thinking that the array is shared because arrays cannot be assigned. Inside a struct, the full array is copied.`);
nat(1,1,'mem','Assume a 4-byte int and an 8-byte double, each aligned to its own size. What number does this program print?',R`union U {
    char s[10];
    int i;
    double d;
};
int main(void) {
    printf("%d", (int)sizeof(union U));
    return 0;
}`,16,
`The members of a union share the same memory. The size must hold the largest member, 10 bytes. It must also be a multiple of the strictest alignment, 8. The next multiple of 8 is 16.`,
`Answering 10 or 22. A union does not add the sizes, but it still needs padding at the end.`);
mcq(2,2,'mem','Assume a 4-byte int on a little-endian machine. What does this program print?',R`union U { int i; unsigned char c[4]; };
int main(void) {
    union U u;
    u.i = 258;
    printf("%d %d %d", u.c[0], u.c[1], u.c[2]);
    return 0;
}`,['2 1 0','0 0 1','1 2 0','258 0 0'],
`258 = 1 x 256 + 2, so the bytes are 02 01 00 00 from the lowest to the highest. A little-endian machine stores the lowest byte first: c[0] = 2, c[1] = 1, c[2] = 0.`,
`Using big-endian order. Then c[0] would be the highest byte.`);
mcq(2,3,'ptr','',R`struct P { int x; int *y; };
int main(void) {
    int v[] = {5, 6, 7};
    struct P s = {10, v};
    struct P *p = &s;
    printf("%d ", ++p->x);
    printf("%d ", *p->y++);
    printf("%d ", ++*p->y);
    printf("%d", v[1]);
    return 0;
}`,['11 5 7 7','11 6 7 7','11 5 6 6','10 5 7 7'],
`-> binds tightest. ++p->x is ++(p->x) = 11. *p->y++ reads v[0] = 5 and then moves the pointer y to v[1]. ++*p->y increases v[1] from 6 to 7.`,
`Reading ++p->x as (++p)->x. The operator -> comes before ++.`);
nat(1,1,'out','What number does this program print?',R`enum E { A, B = 5, C, D = 2, F };
int main(void) {
    printf("%d", A + B + C + D + F);
    return 0;
}`,16,
`The first name is 0 if no value is given. Each next name is the one before plus 1. A = 0, B = 5, C = 6, D = 2, F = 3. The sum is 16.`,
`Letting F continue from C. It continues from D, the name just before it.`);
nat(2,3,'mem','Assume a 4-byte int, 8-byte pointers and an 8-byte double, each aligned to its own size. What number does this program print?',R`struct T {
    char c;
    union { int i; double d; } u;
    short s;
    struct T *next;
};
int main(void) {
    printf("%d", (int)sizeof(struct T));
    return 0;
}`,32,
`c is at 0. The union has size 8 and alignment 8, so it is at 8 to 15. s is at 16 to 17. next needs a multiple of 8, so it is at 24 to 31. The total is 32, which is already a multiple of 8.`,
`Treating the union as 12 bytes, or forgetting the 6 empty bytes after s.`);
msq(1,2,'stmt','struct S x, y; is declared and p = &x. Which are allowed in C?','',[
'*x = y;','*(*p).n and p->n for a member n','*A member of type struct S * inside struct S','if (x == y)'],
`Structs can be assigned but not compared with ==. (*p).n and p->n mean the same. A struct can contain a pointer to its own type, which is how linked lists are made. It cannot contain a full object of its own type.`,
`Thinking that == works because = works. Compare the members one by one.`,{none:'Rules of the C standard.'});

T('dma');
mcq(1,2,'err','What is the main problem in this program?',R`void make(int *p) {
    p = malloc(sizeof(int));
    *p = 5;
}
int main(void) {
    int *q = NULL;
    make(q);
    printf("%d", *q);
    return 0;
}`,['q is still NULL, so *q is undefined behaviour','The block is freed when make returns','malloc cannot be used inside a function','*p = 5 writes to memory that is not allocated'],
`p is a copy of q. malloc changes only the copy, so q stays NULL. The block is also lost, because no pointer to it is left. To repair it, use int **p or return the pointer.`,
`Thinking that the pointer itself is shared. Only the object behind a pointer is shared.`,{none:'Follows from call by value. The test run on Linux also crashed at *q.'});
nat(2,2,'mem','Assume a 4-byte int. How many bytes of heap memory are lost (leaked) when this function returns?',R`void f(void) {
    int i;
    int *p = NULL;
    for (i = 1; i <= 4; i++) {
        p = malloc(i * sizeof(int));
        p[0] = i;
    }
    free(p);
}`,24,
`The loop allocates 4, 8, 12 and 16 bytes. p keeps only the last address, so free(p) frees 16 bytes. The first three blocks are lost: 4 + 8 + 12 = 24.`,
`Thinking that free(p) frees all blocks. One free matches one malloc.`,
{leak:R`#include <stdlib.h>
@@
int main(void){f();return 0;}`});
msq(2,2,'err','Which functions return a pointer that the caller can use safely? Assume that malloc succeeds.',R`int *f1(void) { int x = 1; return &x; }
int *f2(void) { static int x = 1; return &x; }
int *f3(void) { int *p = malloc(sizeof(int)); *p = 1; return p; }
int *f4(void) { int *p; *p = 1; return p; }`,['*f2','*f3','f1','f4'],
`f1 returns the address of a local variable that no longer exists. f2 is safe because a static variable lives until the program ends. f3 is safe because heap memory lives until free. f4 writes through a pointer that has no valid address.`,
`Trusting f1 because it sometimes prints the right value. The behaviour is still undefined.`,{none:'Lifetime rules of the C standard. gcc also warns for f1 and f4.'});
mcq(2,2,'blank','The function must create a matrix with r rows and c columns, so that m[i][j] works. Which pair goes in blanks 1 and 2?',R`int **make(int r, int c) {
    int i;
    int **m = malloc(r * ___1___);
    for (i = 0; i < r; i++)
        m[i] = malloc(c * ___2___);
    return m;
}`,['sizeof(int *) and sizeof(int)','sizeof(int) and sizeof(int *)','sizeof(int) and sizeof(int)','sizeof(int **) and sizeof(int *)'],
`m points to r row pointers, so each element of the first block is an int *. Each row holds c numbers, so each element there is an int. A safe habit is malloc(r * sizeof(*m)).`,
`Using sizeof(int) in both places. With 8-byte pointers, the first block is then too small.`,
{chk:R`#include <stdlib.h>
int main(void){int i,j,s=0,r=3,c=4;int **m=malloc(r*sizeof(int*));for(i=0;i<r;i++)m[i]=malloc(c*sizeof(int));for(i=0;i<r;i++)for(j=0;j<c;j++)m[i][j]=i*j;for(i=0;i<r;i++){for(j=0;j<c;j++)s+=m[i][j];free(m[i]);}free(m);printf("%d",s);return 0;}`,out:'18'});
nat(1,1,'out','What number does this program print? Assume that the memory calls succeed.',R`#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int i, s = 0;
    int *p = calloc(3, sizeof(int));
    p[1] = 4;
    p = realloc(p, 5 * sizeof(int));
    p[3] = 6;
    p[4] = 7;
    for (i = 0; i < 5; i++) s += p[i];
    printf("%d", s);
    free(p);
    return 0;
}`,17,
`calloc fills the block with 0, so p = {0, 0, 0}. After p[1] = 4 it is {0, 4, 0}. realloc keeps the old content. The new places p[3] and p[4] are then set. 4 + 6 + 7 = 17.`,
`Thinking that realloc also sets the new part to 0. It does not. Here the program sets both new places itself.`);
msq(1,2,'stmt','p was returned by malloc. Which statements are TRUE?','',[
'*Calling free(p) twice is undefined behaviour.','*After free(p), the variable p still holds the old address value.','*malloc returns NULL if it cannot get the memory.','sizeof(*p) gives the size of the allocated block.'],
`free releases the block but does not change the variable p. This is called a dangling pointer. A second free of the same block is undefined. sizeof(*p) gives only the size of the type that p points to. C has no standard way to ask for the block size.`,
`Thinking that free(p) sets p to NULL. Do that yourself with p = NULL.`,{none:'Rules of the C standard. It says that the value of p is "indeterminate" after free. In practice the old address stays there, and GATE questions use this meaning.'});

T('bits');
mcq(2,2,'func','What does this function return?',R`int f(unsigned int n) {
    int c = 0;
    while (n) {
        n = n & (n - 1);
        c++;
    }
    return c;
}`,['The number of 1 bits in n','The number of 0 bits in n','The position of the highest 1 bit','The number of bits needed to write n'],
`n - 1 changes the lowest 1 bit to 0 and all bits after it to 1. So n & (n - 1) removes the lowest 1 bit. The loop runs one time for each 1 bit. For 12 = 1100 it returns 2.`,
`Thinking that the loop runs once for each bit position. It jumps over the zeros.`,
{chk:R`@@
int main(void){printf("%d %d %d",f(12),f(255),f(0));return 0;}`,out:'2 8 0'});
nat(1,1,'out','What number does this program print?',R`int main(void) {
    int x = 13, y = 6;
    printf("%d", (x & y) + (x | y) * 2 + (x ^ y));
    return 0;
}`,45,
`13 = 1101 and 6 = 0110. x & y = 0100 = 4. x | y = 1111 = 15. x ^ y = 1011 = 11. 4 + 30 + 11 = 45.`,
`Reading ^ as "to the power of". In C it is XOR. C has no power operator.`);
nat(2,2,'out','What number does this program print?',R`int main(void) {
    int a[] = {4, 9, 7, 4, 9, 12, 7};
    int i, x = 0;
    for (i = 0; i < 7; i++) x ^= a[i];
    printf("%d", x);
    return 0;
}`,12,
`a ^ a = 0 and a ^ 0 = a, and the order does not matter. The pairs 4, 9 and 7 cancel. Only 12 is left.`,
`Doing all XORs by hand. Look for pairs first.`);
nat(2,3,'out','What number does this program print?',R`int main(void) {
    unsigned char x = 0xB4;
    unsigned char y = (x << 4) | (x >> 4);
    printf("%d", y);
    return 0;
}`,75,
`x << 4 moves the lower half up, and x >> 4 moves the upper half down. The unsigned char keeps only 8 bits. So the two hex digits swap places: 0xB4 becomes 0x4B = 4 x 16 + 11 = 75.`,
`Losing the 8-bit limit. x << 4 is calculated as an int (0xB40), and the extra bits are cut off in the assignment.`);
msq(2,2,'stmt','n is an unsigned int and n > 0. Which expressions are true exactly when n is a power of 2?','',[
'*(n & (n - 1)) == 0','*(n & -n) == n','(n | (n - 1)) == n','n % 2 == 0'],
`A power of 2 has only one 1 bit. n & (n - 1) removes the lowest 1 bit, so nothing is left. n & -n keeps only the lowest 1 bit, so it is equal to n. The third expression is true for odd numbers. The fourth is true for all even numbers.`,
`Accepting n % 2 == 0. 6 is even, but it is not a power of 2, and 1 = 2^0 is odd.`,
{chk:R`int main(void){unsigned n;int r[4]={1,1,1,1};for(n=1;n<5000;n++){int p=0;unsigned k;for(k=1;k<=n;k*=2)if(k==n)p=1;
if(((n&(n-1))==0)!=p)r[0]=0;if(((n&-n)==n)!=p)r[1]=0;if(((n|(n-1))==n)!=p)r[2]=0;if((n%2==0)!=p)r[3]=0;}printf("%d%d%d%d",r[0],r[1],r[2],r[3]);return 0;}`,bits:1});
nat(1,1,'out','What number does this program print?',R`#define SQR(x) x * x
int main(void) {
    printf("%d", SQR(2 + 3) + 100 / SQR(5));
    return 0;
}`,111,
`A macro is only text replacement. SQR(2 + 3) becomes 2 + 3 * 2 + 3 = 11. 100 / SQR(5) becomes 100 / 5 * 5 = 100. 11 + 100 = 111.`,
`Calculating the argument first, as in a function call. The safe form is ((x) * (x)).`);
mcq(2,2,'out','',R`#define MAX(a, b) ((a) > (b) ? (a) : (b))
int c = 0;
int next(void) { return ++c; }
int main(void) {
    int m = MAX(next(), 0);
    printf("%d %d", m, c);
    return 0;
}`,['2 2','1 1','1 2','2 1'],
`The macro writes next() two times: ((next()) > (0) ? (next()) : (0)). The first call returns 1 for the test. The second call returns 2, and this is the result. So m = 2 and c = 2.`,
`Thinking that the argument runs only one time. That is true for a function, not for a macro.`);
mcq(1,2,'out','',R`#define STR(x) #x
#define JOIN(a, b) a##b
int main(void) {
    int n1 = 5, n2 = 7;
    printf("%s=%d", STR(n1 + n2), JOIN(n, 2));
    return 0;
}`,['n1 + n2=7','12=7','n1 + n2=5','n1 + n2=12'],
`# changes the argument into a string and does not calculate it: "n1 + n2". ## joins two parts into one name: n and 2 become n2, which is 7.`,
`Calculating 5 + 7. The preprocessor works on text, before the program runs.`);
mcq(1,2,'out','',R`#define N 3
int f(void) { return N; }
#undef N
#define N 8
int main(void) {
    int x = N;
#if N > 5 && !defined(M)
    x += f();
#else
    x -= f();
#endif
    printf("%d N", x);
    return 0;
}`,['11 N','16 N','5 N','11 8'],
`A macro has the value that is valid at that line. f was written when N was 3, so it returns 3. In main N is 8. 8 > 5 is true and M is not defined, so x = 8 + 3 = 11. Text inside quotes is never replaced, so N is printed as it is.`,
`Using the last value of N everywhere, or replacing the N inside the string.`);
};

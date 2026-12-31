// Append new questions at the end of a topic only: ids come from the order, and saved progress uses the ids.
const R = String.raw;
module.exports = ({ T, mcq, nat, msq }) => {
T('types');
mcq(1,1,'out','',R`int main(void) {
    int i = -1;
    unsigned int u = 1;
    if (i < u) printf("less");
    else printf("not less");
    return 0;
}`,['not less','less','Compile error','Nothing is printed'],
`An int meets an unsigned int, so the int is converted to unsigned. -1 becomes 4294967295 (with a 4-byte int). 4294967295 < 1 is false, so the else part runs.`,
`Reading i < u as normal maths. Check the types before you compare the values.`);
nat(1,1,'out','What number does this program print?',R`int main(void) {
    unsigned char x = 200;
    x = x + 100;
    printf("%d", x);
    return 0;
}`,44,
`x + 100 is calculated as an int, so it is 300. An unsigned char keeps only values 0 to 255, so the stored value is 300 mod 256 = 44.`,
`Answering 300. The addition is correct as an int. The loss happens in the assignment.`);
mcq(1,1,'mem','Assume a 4-byte int. What does this program print?',R`int main(void) {
    char c = 'a';
    printf("%d %d", (int)sizeof(c), (int)sizeof('a'));
    return 0;
}`,['1 4','1 1','4 4','4 1'],
`c is a char, so its size is 1. In C, a character constant such as 'a' has type int, so its size is 4.`,
`Using the C++ rule. In C++ the type of 'a' is char, but in C it is int.`);
nat(1,1,'out','What number does this program print?',R`int main(void) {
    int s = 010 + 0x10 + 10;
    printf("%d", s);
    return 0;
}`,34,
`010 starts with 0, so it is octal: 8. 0x10 is hexadecimal: 16. 10 is decimal. 8 + 16 + 10 = 34.`,
`Reading 010 as ten. A leading zero changes the base to 8.`);
mcq(1,2,'out','',R`int main(void) {
    float f = 0.1f;
    if (f == 0.1) printf("equal ");
    else printf("different ");
    f = 0.5f;
    if (f == 0.5) printf("equal");
    else printf("different");
    return 0;
}`,['different equal','equal equal','different different','equal different'],
`0.1 has no exact binary form. The float 0.1f and the double 0.1 are rounded to different values, so they are not equal. 0.5 is exactly 1/2, so float and double store the same value.`,
`Saying that float and double never compare equal. They do when the value has an exact short binary form.`);
mcq(1,2,'out','',R`int main(void) {
    int x = 5;
    int s = (int)sizeof(x++);
    printf("%d %d", x, s);
    return 0;
}`,['5 4','6 4','5 5','6 5'],
`sizeof needs only the type of x++, which is int, so the result is 4. The expression inside sizeof is not run, so x stays 5. (A 4-byte int is assumed.)`,
`Applying the increment. The operand of sizeof is not evaluated, except for variable length arrays.`);
nat(2,2,'out','What number does this program print? Write one digit after the decimal point.',R`int main(void) {
    int a = 7, b = 2;
    double r = a / b + a / 2.0 + (double)(a / b);
    printf("%.1f", r);
    return 0;
}`,9.5,
`a / b divides two ints: 3. a / 2.0 is a double division: 3.5. In (double)(a / b) the int division happens first, so the cast gives 3.0. 3 + 3.5 + 3.0 = 9.5.`,
`Thinking the cast in (double)(a / b) saves the fraction. The fraction is already lost inside the brackets.`);
msq(2,2,'stmt','Assume a 4-byte int with two\'s complement. Which statements are TRUE?','',[
'*The expression 3u - 5u > 0 is true.','*Unsigned overflow wraps around and is well defined.','*Signed int overflow is undefined behaviour.','The type char is always signed.'],
`Unsigned arithmetic works modulo 2^32, so 3u - 5u is a large positive number and the comparison is true. The C standard defines this wrap-around. It does not define signed overflow. The signedness of plain char depends on the compiler.`,
`Treating signed and unsigned overflow the same way. Only unsigned wrap-around is defined.`,
{none:'Facts from the C standard. The first one was also run.'});
mcq(2,3,'out','Assume a 4-byte int. What does this program print?',R`int main(void) {
    unsigned int n = 3;
    int sum = 0;
    int i;
    for (i = -2; i < n; i++)
        sum += i;
    printf("%d %d", i, sum);
    return 0;
}`,['-2 0','3 0','3 3','The loop never ends'],
`i < n compares int with unsigned, so i = -2 is converted to 4294967294. That is not less than 3, so the loop body never runs. i stays -2 and sum stays 0.`,
`Running the loop from -2 to 2. The condition is false the first time.`);

T('ops');
mcq(2,2,'out','',R`int main(void) {
    int i = 0, j = 1, k = 2, m;
    m = i++ || j++ && k++;
    printf("%d %d %d %d", i, j, k, m);
    return 0;
}`,['1 2 3 1','1 1 2 0','1 2 2 1','1 1 2 1'],
`&& binds tighter than ||, so it is i++ || (j++ && k++). i++ gives 0, so the right side must run. j++ gives 1, so k++ also runs and gives 2. The result m is 1, and all three variables increase.`,
`Stopping too early. || skips the right side only when the left side is true.`);
mcq(2,2,'out','',R`int main(void) {
    int a = 6, b = 3;
    if (a & b == 2) printf("yes ");
    else printf("no ");
    if ((a & b) == 2) printf("yes");
    else printf("no");
    return 0;
}`,['no yes','yes yes','yes no','no no'],
`== has higher precedence than &. So a & b == 2 means a & (b == 2) = 6 & 0 = 0, which is false. With brackets, 6 & 3 = 110 & 011 = 010 = 2, so the second test is true.`,
`Assuming & works like + before ==. The operators &, ^ and | are all weaker than ==.`);
nat(1,1,'out','What number does this program print?',R`int main(void) {
    int x = (2, 5, 3);
    int y = (x += 4, x * 2);
    printf("%d", x + y);
    return 0;
}`,21,
`The comma operator runs each part from left to right and keeps the last value. x = 3. Then x becomes 7 and y = 14. 7 + 14 = 21.`,
`Taking the first value, 2. The comma operator keeps the last value.`);
mcq(1,1,'out','',R`int main(void) {
    printf("%d %d", 5 > 3 > 2, 5 > 3 && 3 > 2);
    return 0;
}`,['0 1','1 1','1 0','0 0'],
`5 > 3 > 2 is (5 > 3) > 2, which is 1 > 2, so it is 0. The second expression joins two true tests, so it is 1.`,
`Reading 5 > 3 > 2 as in maths. Each comparison gives 0 or 1, and that number goes into the next comparison.`);
mcq(1,1,'out','',R`int main(void) {
    printf("%d %d %d", -7 / 3, -7 % 3, 7 % -3);
    return 0;
}`,['-2 -1 1','-3 2 -2','-2 1 -1','-3 -1 1'],
`Integer division cuts toward zero, so -7 / 3 = -2. The remainder follows a = (a/b)*b + a%b: -7 - (-6) = -1. For 7 % -3 the quotient is -2, so the remainder is 7 - 6 = 1. The remainder has the sign of the left operand.`,
`Using the maths rule where a remainder is never negative.`);
mcq(1,2,'out','',R`int main(void) {
    int a = 5, b = 10, c = 15;
    int r = a > b ? a : b > c ? b : c;
    printf("%d", r);
    return 0;
}`,['15','10','5','1'],
`The ?: operator groups from right to left: a > b ? a : (b > c ? b : c). 5 > 10 is false, so the second part runs. 10 > 15 is false, so r = c = 15. This finds the largest of three numbers.`,
`Grouping from the left. The operator ?: is right associative.`);
msq(2,3,'stmt','int i and int a[10] are valid, and all indexes stay inside the array. Which statements have undefined behaviour (UB)?','',[
'*i = i++ + 1;','*a[i] = i++;','*printf("%d %d", i++, i++);','i = i + 1;'],
`Changing a variable and using it again without a sequence point between them is undefined. The first three do this. i = i + 1 only reads i to find the new value, so it is fine. The commas between function arguments are not comma operators, so they give no order.`,
`Trying to find an output for such code. If the question has an option "undefined behaviour", check for this first.`,
{none:'Sequence point rule of the C standard. gcc -Wsequence-point also warns for the first three.'});
mcq(2,3,'out','',R`int main(void) {
    int x = 1, y = 0, z = 5;
    int r = x-- && y++ || z-- > 5;
    printf("%d %d %d %d", x, y, z, r);
    return 0;
}`,['0 1 4 0','0 0 4 0','0 1 5 1','0 1 4 1'],
`It groups as (x-- && y++) || (z-- > 5). x-- gives 1 and x becomes 0. y++ gives 0 and y becomes 1, so the && part is 0. Now z-- > 5 runs: 5 > 5 is 0 and z becomes 4. So r = 0.`,
`Using the new value of z or y. The postfix operators give the old value to the expression.`);
T('control');
mcq(1,1,'out','',R`int main(void) {
    int n = 2;
    switch (n) {
        case 1: printf("A");
        case 2: printf("B");
        case 3: printf("C"); break;
        default: printf("D");
    }
    return 0;
}`,['BC','B','BCD','ABC'],
`The switch jumps to case 2 and prints B. There is no break, so it falls into case 3 and prints C. The break stops it there.`,
`Stopping at the end of case 2. Only break ends a case.`);
mcq(2,2,'out','',R`int main(void) {
    int i;
    for (i = 0; i < 5; i++) {
        switch (i) {
            default: printf("d");
            case 1: printf("1"); break;
            case 3: continue;
        }
        printf("-");
    }
    return 0;
}`,['d1-1-d1-d1-','d1-1-d1-1-d1-','d-1-d-d-','d1-1-d1--d1-'],
`i = 0 has no case, so default prints d and falls into case 1, which prints 1. i = 1 prints 1. i = 2 prints d1. For i = 3, continue skips the rest of the loop body, so no dash is printed. i = 4 prints d1.`,
`Two traps: default can be first and still fall through, and continue belongs to the loop, not to the switch.`);
nat(2,2,'count','What number does this program print?',R`int main(void) {
    int i, j, c = 0;
    for (i = 1; i <= 64; i *= 2)
        for (j = 0; j < i; j++)
            c++;
    printf("%d", c);
    return 0;
}`,127,
`The outer loop runs with i = 1, 2, 4, 8, 16, 32, 64. The inner loop runs i times. The sum 1 + 2 + 4 + ... + 64 = 2 x 64 - 1 = 127.`,
`Answering 64 x 7. The inner loop does not run 64 times each time. This is a geometric sum, so the work is O(n), not O(n log n).`);
mcq(1,1,'out','',R`int main(void) {
    int i, s = 0;
    for (i = 1; i <= 4; i++);
        s += i;
    printf("%d", s);
    return 0;
}`,['5','10','4','0'],
`The semicolon after for (...) is an empty loop body. The loop only counts until i = 5. Then s += i runs one time, so s = 5.`,
`Trusting the indentation. The compiler sees only the semicolon.`);
nat(2,2,'out','What number does this program print?',R`int main(void) {
    int i, j = 0;
    for (i = 100; i > 0; i /= 2)
        j = j + i;
    printf("%d", j);
    return 0;
}`,197,
`i takes the values 100, 50, 25, 12, 6, 3, 1. Each division drops the fraction. The sum is 197.`,
`Using the formula 2n - 1 = 199. That formula is exact only when n is a power of 2.`);
mcq(1,2,'out','',R`int main(void) {
    int a = 0, b = 5;
    if (a > 0)
        if (b > 0) printf("X");
    else printf("Y");
    printf("Z");
    return 0;
}`,['Z','YZ','XZ','XYZ'],
`An else belongs to the nearest if that has no else, so it belongs to if (b > 0). a > 0 is false, so that whole inner if-else is skipped. Only Z is printed.`,
`Following the indentation and printing Y. This is called the dangling else problem.`);
mcq(2,2,'func','What does this function return for a positive integer n?',R`int f(int n) {
    int r = 0;
    while (n > 0) {
        r = r * 10 + n % 10;
        n = n / 10;
    }
    return r;
}`,['The digits of n in reverse order','The sum of the digits of n','The number of digits in n','The largest digit of n'],
`n % 10 takes the last digit. r * 10 + digit puts it at the end of r. n / 10 removes it from n. With n = 123, r becomes 3, 32, 321.`,
`Guessing from one-digit input. Test with a number such as 123, because all digits are different.`,
{chk:R`@@
int main(void){printf("%d %d",f(123),f(9074));return 0;}`,out:'321 4709'});
msq(1,2,'stmt','Which statements about the switch statement in C are TRUE?','',[
'*Case labels must be integer constant expressions.','*The default label can be placed before the case labels.','*Two case labels in one switch cannot have the same value.','The switch expression can be a float.'],
`Case labels must be constants with an integer type, and each value can appear only once. default can be anywhere in the switch. The switch expression must have an integer type, so float is not allowed.`,
`Thinking that default must be last. It is common style, but it is not a rule.`,{none:'Rules of the C standard.'});
nat(2,3,'count','How many times is the character * printed?',R`int main(void) {
    int n = 5, i, j, k;
    for (i = 1; i <= n; i++)
        for (j = i; j <= n; j++)
            for (k = i; k <= j; k++)
                printf("*");
    return 0;
}`,35,
`For one pair (i, j), the inner loop prints j - i + 1 stars. For a fixed i the total is 1 + 2 + ... + (n - i + 1). For n = 5 the sums are 15 + 10 + 6 + 3 + 1 = 35. The general formula is n(n+1)(n+2)/6.`,
`Answering 5 x 5 x 5. Both inner loops start from i, so they get shorter.`,{stars:1});
mcq(1,1,'out','',R`int main(void) {
    int i = 10;
    do {
        printf("%d ", i);
        i -= 3;
    } while (i > 10);
    printf("%d", i);
    return 0;
}`,['10 7','10','7','10 7 4 1 -2'],
`A do-while loop runs its body one time before it tests the condition. It prints 10 and i becomes 7. 7 > 10 is false, so the loop ends and 7 is printed.`,
`Testing the condition first, as in a while loop.`);

T('func');
mcq(1,1,'out','',R`void swap(int x, int y) {
    int t = x;
    x = y;
    y = t;
}
int main(void) {
    int a = 1, b = 2;
    swap(a, b);
    printf("%d %d", a, b);
    return 0;
}`,['1 2','2 1','2 2','1 1'],
`C passes arguments by value. swap gets copies of a and b and changes only the copies. a and b in main do not change.`,
`Trusting the name of the function. To change a and b, it must receive their addresses.`);
mcq(2,2,'out','',R`void f(int *p, int *q) {
    p = q;
    *p = 20;
}
int main(void) {
    int i = 0, j = 1;
    f(&i, &j);
    printf("%d %d", i, j);
    return 0;
}`,['0 20','20 1','20 20','0 1'],
`p = q changes only the local pointer p. Now p and q both point to j. *p = 20 stores 20 in j. i is never changed.`,
`Thinking that p = q copies the value of j into i. That would be *p = *q.`);
mcq(1,2,'mem','Assume a 4-byte int and 8-byte pointers. What does this program print?',R`void f(int a[10]) {
    printf("%d ", (int)sizeof(a));
}
int main(void) {
    int a[10];
    f(a);
    printf("%d", (int)sizeof(a));
    return 0;
}`,['8 40','40 40','40 8','8 8'],
`An array parameter is really a pointer: int a[10] means int *a. So sizeof(a) inside f is the pointer size, 8. In main, a is a real array: 10 x 4 = 40.`,
`Believing the 10 in the parameter. The compiler ignores it.`);
mcq(1,1,'out','',R`int main(void) {
    int n = printf("GATE");
    printf("%d", printf("%d", n * 25));
    return 0;
}`,['GATE1003','GATE100','GATE1004','1003GATE'],
`printf returns the number of characters it printed. The first call prints GATE and returns 4. The inner call prints 100 and returns 3. The outer call then prints 3.`,
`Forgetting that the inner printf runs first, because its result is an argument.`);
nat(2,2,'out','What number does this program print?',R`int g = 10;
int f(int x, int *y) {
    x = x + 1;
    *y = *y + x;
    g = g + *y;
    return x + *y;
}
int main(void) {
    int a = 2, b = 3;
    int r = f(a, &b);
    printf("%d", a + b + r + g);
    return 0;
}`,33,
`Inside f, x = 3. *y = 3 + 3 = 6, so b = 6. g = 10 + 6 = 16. f returns 3 + 6 = 9. In main, a is still 2. The sum is 2 + 6 + 9 + 16 = 33.`,
`Changing a to 3. x is only a copy of a.`);
nat(2,3,'out','What number does this program print?',R`void f(int *x, int y) {
    *x = *x + y;
    y = *x;
}
int main(void) {
    int a = 5, b = 3;
    f(&a, b);
    f(&b, a);
    f(&a, a);
    printf("%d", a - b);
    return 0;
}`,5,
`Call 1: a = 5 + 3 = 8, b stays 3. Call 2: b = 3 + 8 = 11. Call 3: y gets a copy of a, 8, and then a = 8 + 8 = 16. 16 - 11 = 5.`,
`Letting y = *x change the caller. y is a copy, so that line has no effect outside.`);
mcq(2,2,'out','',R`int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }
int main(void) {
    int (*op[3])(int, int) = {add, sub, mul};
    int i, r = 2;
    for (i = 0; i < 3; i++)
        r = op[i](r, i + 1);
    printf("%d", r);
    return 0;
}`,['3','6','9','1'],
`op is an array of 3 pointers to functions. i = 0: add(2, 1) = 3. i = 1: sub(3, 2) = 1. i = 2: mul(1, 3) = 3.`,
`Using r = 2 in every step. The result of one call goes into the next call.`);
msq(1,2,'stmt','Which statements about C functions are TRUE?','',[
'*C passes all arguments by value, also pointers.','*A function can return a struct.','*The order in which function arguments are evaluated is not specified.','A function can return an array.'],
`A pointer is also passed as a copy, but the copy points to the same object. Struct values can be returned. C does not fix the order of argument evaluation. An array type is not allowed as a return type. A function can return a pointer to an element instead.`,
`Calling pointer arguments "call by reference". In C it is still call by value: the value is an address.`,{none:'Rules of the C standard.'});
mcq(2,3,'out','',R`int *next(void) {
    static int v = 1;
    v *= 2;
    return &v;
}
int main(void) {
    int *p = next();
    int a = *p;
    int *q = next();
    printf("%d %d %d", a, *p, *q);
    return 0;
}`,['2 4 4','2 2 4','2 4 8','The behaviour is undefined'],
`v is static, so there is only one v and it lives until the program ends. Returning its address is safe. a = 2 is a copy. After the second call, v = 4. p and q both point to v, so both give 4.`,
`Thinking p keeps the old value. p holds an address, not a value.`);

T('rec');
nat(2,2,'count','fib(6) is called one time. How many calls of fib happen in total, with the first call included?',R`int fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}`,25,
`Let C(n) be the number of calls. C(0) = C(1) = 1 and C(n) = 1 + C(n-1) + C(n-2). So C(2) = 3, C(3) = 5, C(4) = 9, C(5) = 15, C(6) = 25.`,
`Giving the value of fib(6), which is 8. The question asks for the number of calls.`,
{chk:R`int c;int fib(int n){c++;if(n<2)return n;return fib(n-1)+fib(n-2);}
int main(void){fib(6);printf("%d",c);return 0;}`,out:'25'});
mcq(1,1,'out','',R`void f(int n) {
    if (n == 0) return;
    printf("%d", n);
    f(n - 1);
    printf("%d", n);
}
int main(void) {
    f(3);
    return 0;
}`,['321123','321321','123321','332211'],
`The first printf runs on the way down: 3, 2, 1. The second printf waits until the inner call returns, so it runs on the way up: 1, 2, 3.`,
`Printing 321 two times. Work after the recursive call happens in reverse order.`);
mcq(1,1,'func','What does f(n) print for a positive integer n?',R`void f(int n) {
    if (n > 1) f(n / 2);
    printf("%d", n % 2);
}`,['n in binary','n in binary, in reverse order','The number of 1 bits in n','n in octal'],
`n % 2 is the last bit. The function first calls itself for n / 2, so the higher bits are printed before the last bit. f(6) prints 110.`,
`Saying "reverse order". That is true only when printf comes before the recursive call.`,
{chk:R`@@
int main(void){f(6);printf(" ");f(19);return 0;}`,out:'110 10011'});
nat(2,3,'count','M(99) is called one time. How many calls of M happen in total, with the first call included?',R`int M(int n) {
    if (n > 100) return n - 10;
    return M(M(n + 11));
}`,5,
`M(99) calls M(110), which returns 100. Then it calls M(100). That calls M(111), which returns 101, and then M(101), which returns 91. The calls are M(99), M(110), M(100), M(111), M(101): 5 calls.`,
`Missing the outer call in M(M(...)). Each step makes two calls: the inner one first, then the outer one.`,
{chk:R`int c;int M(int n){c++;if(n>100)return n-10;return M(M(n+11));}
int main(void){int r=M(99);printf("%d %d",c,r);return 0;}`,out:'5 91'});
nat(2,2,'out','What number does f(3, 10) return?',R`int f(int x, int n) {
    if (n == 0) return 1;
    int h = f(x, n / 2);
    if (n % 2 == 0) return h * h;
    return h * h * x;
}`,59049,
`The function calculates x to the power n by halving n. n goes 10, 5, 2, 1, 0. The results on the way back are 1, 3, 9, 243, 59049. So f(3, 10) = 3^10 = 59049.`,
`Expanding all calls by hand with multiplication. First find what the function does, then use the formula. It needs only O(log n) calls.`,
{chk:R`@@
int main(void){printf("%d",f(3,10));return 0;}`,out:'59049'});
nat(2,3,'out','What number does A(2, 3) return?',R`int A(int m, int n) {
    if (m == 0) return n + 1;
    if (n == 0) return A(m - 1, 1);
    return A(m - 1, A(m, n - 1));
}`,9,
`This is the Ackermann function. Solve it row by row. A(0, n) = n + 1. A(1, n) = n + 2. A(2, n) = 2n + 3. So A(2, 3) = 9.`,
`Drawing the full call tree. Find a formula for each small m instead.`,
{chk:R`@@
int main(void){printf("%d",A(2,3));return 0;}`,out:'9'});
nat(2,3,'out','What number does this program print?',R`int f(int *a, int n) {
    if (n <= 0) return 0;
    if (*a % 2 == 0) return *a + f(a + 1, n - 1);
    return *a - f(a + 1, n - 1);
}
int main(void) {
    int a[] = {12, 7, 13, 4, 11, 6};
    printf("%d", f(a, 6));
    return 0;
}`,15,
`Go from the end. f at 6 = 6 + 0 = 6. At 11 (odd): 11 - 6 = 5. At 4: 4 + 5 = 9. At 13: 13 - 9 = 4. At 7: 7 - 4 = 3. At 12: 12 + 3 = 15.`,
`Going from left to right and giving each number a fixed sign. The minus changes the sign of the whole rest.`);
mcq(2,2,'blank','The function must return 1 if the first n characters of s are the same in both directions (a palindrome), and 0 if not. Which expression goes in the blank?',R`int pal(const char *s, int n) {
    if (n <= 1) return 1;
    if (s[0] != s[n - 1]) return 0;
    return ______;
}`,['pal(s + 1, n - 2)','pal(s + 1, n - 1)','pal(s, n - 2)','pal(s - 1, n - 2)'],
`After the first and last characters match, both must be removed. s + 1 removes the first one. The length then goes down by 2, because the last one is removed too.`,
`Choosing n - 1. That removes only one character, so the last character is tested again.`,
{chk:R`int pal(const char *s,int n){if(n<=1)return 1;if(s[0]!=s[n-1])return 0;return pal(s+1,n-2);}
int main(void){printf("%d%d%d%d",pal("level",5),pal("abba",4),pal("abca",4),pal("ab",2));return 0;}`,out:'1100'});
msq(2,2,'stmt','int range problems and stack overflow by large input are ignored. For which calls does f end normally?',R`int f(int n) {
    if (n == 0) return 0;
    return 1 + f(n - 2);
}`,['*f(0)','*f(8)','f(7)','f(-2)'],
`The recursion stops only when n is exactly 0. An even positive n reaches 0. 7 goes 7, 5, 3, 1, -1 and jumps over 0. A negative n moves away from 0.`,
`Checking only that a base case exists. You must also check that every input reaches it.`,
{chk:R`int d;int f(int n){if(++d>1000)return 0;if(n==0)return 0;return 1+f(n-2);}
int t(int n){d=0;f(n);return d<=1000;}
int main(void){printf("%d%d%d%d",t(0),t(8),t(7),t(-2));return 0;}`,bits:1});
nat(1,1,'count','How many moves does the Tower of Hanoi algorithm make for 6 disks? The function counts the moves.',R`int hanoi(int n) {
    if (n == 0) return 0;
    return 2 * hanoi(n - 1) + 1;
}`,63,
`H(n) = 2H(n-1) + 1 gives 0, 1, 3, 7, 15, 31, 63. The formula is 2^n - 1.`,
`Answering 64. Subtract 1.`,
{chk:R`@@
int main(void){printf("%d",hanoi(6));return 0;}`,out:'63'});
nat(2,2,'count','How many times does this program print the character X?',R`void f(int n) {
    if (n <= 0) return;
    printf("X");
    f(n - 1);
    f(n - 3);
}
int main(void) {
    f(7);
    return 0;
}`,18,
`Let T(n) be the number of X. T(n) = 0 for n <= 0 and T(n) = 1 + T(n-1) + T(n-3). T(1) = 1, T(2) = 2, T(3) = 3, T(4) = 5, T(5) = 8, T(6) = 12, T(7) = 18.`,
`Forgetting that f(0), f(-1) and f(-2) return without printing. They count as calls, but not as prints.`,{stars:1});
mcq(2,2,'out','',R`int b(int n);
int a(int n) {
    if (n <= 0) return 1;
    return n + b(n - 1);
}
int b(int n) {
    if (n <= 0) return 2;
    return n * a(n - 2);
}
int main(void) {
    printf("%d", a(6));
    return 0;
}`,['31','36','26','21'],
`a(6) = 6 + b(5). b(5) = 5 * a(3). a(3) = 3 + b(2). b(2) = 2 * a(0) = 2 * 1 = 2. Going back: a(3) = 5, b(5) = 25, a(6) = 31.`,
`Mixing the two base cases. a returns 1 and b returns 2. Write down which function you are in.`);

T('storage');
nat(1,1,'out','What number does this program print?',R`int f(void) {
    static int x = 5;
    int y = 5;
    x++;
    y++;
    return x + y;
}
int main(void) {
    int s = 0, i;
    for (i = 0; i < 3; i++) s += f();
    printf("%d", s);
    return 0;
}`,39,
`x is static, so it keeps its value between calls: 6, 7, 8. y is created again in each call, so it is always 6. The returns are 12, 13, 14. The sum is 39.`,
`Starting x from 5 in every call. A static variable is initialised only one time.`);
mcq(1,1,'out','',R`int x = 1;
int main(void) {
    int x = 2;
    {
        int x = 3;
        x++;
        printf("%d ", x);
    }
    printf("%d", x);
    return 0;
}`,['4 2','4 3','4 4','3 1'],
`Each block has its own x. The inner x is 3 and becomes 4. After the block ends, the name x means the x of main again, which is still 2. The global x is hidden.`,
`Letting x++ change the outer x. The inner declaration makes a new variable.`);
mcq(2,2,'out','',R`int x = 10;
void f(void) { x += 5; }
void g(void) {
    int x = 100;
    f();
    x++;
}
int main(void) {
    g();
    f();
    printf("%d", x);
    return 0;
}`,['20','15','106','111'],
`C uses static scope: a name is linked to the place where the function is written, not where it is called. The x in f is always the global x. f runs two times, so the global x is 10 + 5 + 5 = 20.`,
`Using the x of g inside f. That would be dynamic scope, and C does not have it.`);
nat(2,3,'out','What number does this program print?',R`int f(int n) {
    static int r = 0;
    if (n <= 0) return 1;
    if (n > 3) {
        r = n;
        return f(n - 2) + 2;
    }
    return f(n - 1) + r;
}
int main(void) {
    printf("%d", f(5));
    return 0;
}`,18,
`f(5): r = 5, returns f(3) + 2. f(3) = f(2) + r, f(2) = f(1) + r, f(1) = f(0) + r, f(0) = 1. r is 5 all the time. So f(3) = 1 + 5 + 5 + 5 = 16, and f(5) = 18.`,
`Using r = 0 in the inner calls. There is one r for all calls.`);
nat(2,3,'out','What number does this program print?',R`int f(int n) {
    static int s = 0;
    int t;
    if (n == 0) return s;
    s += n;
    t = f(n - 1);
    return t + s;
}
int main(void) {
    printf("%d", f(3));
    return 0;
}`,24,
`The additions to s happen on the way down: s = 3, 5, 6. f(0) returns 6. The addition t + s happens on the way back, when s is already 6 for every call. So the result is 6 + 6 + 6 + 6 = 24.`,
`Using the old values 6, 5 and 3 of s on the way back. All calls share one s, and its last value is 6.`);
msq(1,2,'stmt','Which statements are TRUE?','',[
'*A static local variable without an initial value starts at 0.','*A global variable without an initial value starts at 0.','A local auto variable without an initial value starts at 0.','A static local variable can be used by its name in other functions.'],
`Variables with static storage (globals and static locals) start at 0. An auto variable has an unknown value until you set it. static changes the lifetime of a local variable, not its scope, so other functions cannot use the name.`,
`Mixing lifetime and scope. Lifetime is how long it exists. Scope is where the name can be used.`,{none:'Rules of the C standard.'});
mcq(1,2,'mem','In the usual memory layout of a C program, where are g, s, a and the block that p points to?',R`int g = 5;
int main(void) {
    static int s;
    int a = 1;
    int *p = malloc(4);
    free(p);
    return 0;
}`,['g: data, s: bss, a: stack, block: heap','g: data, s: stack, a: stack, block: heap','g: heap, s: bss, a: stack, block: stack','g: bss, s: data, a: heap, block: heap'],
`g is a global with a non-zero initial value, so it is in the data segment. s is static without an initial value, so it is in the bss segment, which is filled with 0. a is a local variable on the stack. malloc takes memory from the heap. The pointer p itself is on the stack.`,
`Putting s on the stack because it is written inside main. static moves it out of the stack.`,{none:'Usual layout on Linux and Windows. The C standard does not name these segments.'});
mcq(1,2,'err','Which line does the compiler reject?',R`int main(void) {
    register int r = 5;    /* line 1 */
    static int s = 3 + 4;  /* line 2 */
    int a = r + s;         /* line 3 */
    int *p = &r;           /* line 4 */
    return a + *p;
}`,['Line 4','Line 1','Line 2','Line 3'],
`A register variable may be in a CPU register, so C does not allow the address operator & on it. Line 2 is fine, because 3 + 4 is a constant expression.`,
`Choosing line 2. A static variable needs a constant initial value, and 3 + 4 is constant. A value such as r would be an error.`,{fail:'address of register'});
mcq(2,2,'out','',R`int main(void) {
    int i;
    for (i = 0; i < 3; i++) {
        static int a = 1;
        int b = 1;
        a += b;
        b += a;
        printf("%d%d ", a, b);
    }
    return 0;
}`,['23 34 45 ','23 23 23 ','23 35 48 ','12 23 34 '],
`a is created one time and keeps its value: 2, 3, 4. b is created again as 1 in every round, and then b = 1 + a: 3, 4, 5. So the pairs are 23, 34, 45.`,
`Letting b keep its value. b is an auto variable of the loop block, so it starts again each time.`);

T('arr');
nat(1,1,'ptr','The array int a[4][5] is stored in row-major order. It starts at address 2000 and an int has 4 bytes. What is the address of a[2][3]?','',2052,
`Address = base + (i x columns + j) x size = 2000 + (2 x 5 + 3) x 4 = 2000 + 52 = 2052.`,
`Multiplying i by the number of rows. In row-major order you skip full rows, and one row has as many elements as there are columns.`,
{chk:R`int main(void){static int a[4][5];printf("%d",2000+(int)((char*)&a[2][3]-(char*)a));return 0;}`,out:'2052'});
nat(1,1,'out','What number does this program print?',R`int main(void) {
    int a[6] = {4, 2, [4] = 7};
    int i, s = 0;
    for (i = 0; i < 6; i++) s += a[i] * i;
    printf("%d", s);
    return 0;
}`,30,
`If at least one element is given, all other elements become 0. So a = {4, 2, 0, 0, 7, 0}. The sum is 4x0 + 2x1 + 7x4 = 30.`,
`Thinking that the other elements have unknown values. That is true only when there is no initialiser at all.`);
mcq(2,2,'ptr','Assume a 4-byte int. The array a starts at address 1000. What are the values of a + 1, &a[0] + 1 and &a + 1?',R`int a[5];`,['1004, 1004, 1020','1004, 1004, 1004','1001, 1001, 1005','1004, 1020, 1020'],
`a becomes a pointer to its first element, so a + 1 moves by 4 bytes. &a[0] + 1 is the same. &a has the type "pointer to an array of 5 int", so &a + 1 moves by the full array, 20 bytes.`,
`a and &a hold the same address, but they have different types. The type decides the size of the step.`,
{chk:R`int main(void){int a[5];char*b=(char*)a;printf("%d, %d, %d",1000+(int)((char*)(a+1)-b),1000+(int)((char*)(&a[0]+1)-b),1000+(int)((char*)(&a+1)-b));return 0;}`,out:'1004, 1004, 1020'});
nat(2,2,'ptr','What number does this program print?',R`int main(void) {
    int a[3][4] = {
        {1, 2, 3, 4},
        {5, 6, 7, 8},
        {9, 10, 11, 12}
    };
    printf("%d", *(*(a + 1) + 2) + *(a[2] + 1) + **a);
    return 0;
}`,18,
`*(*(a + 1) + 2) is a[1][2] = 7. *(a[2] + 1) is a[2][1] = 10. **a is a[0][0] = 1. The sum is 18.`,
`Counting from 1. Change every part into the a[i][j] form first.`);
mcq(2,2,'mem','Assume a 4-byte int. What does this program print?',R`int main(void) {
    int a[3][4];
    printf("%d %d %d", (int)sizeof(a), (int)sizeof(a[0]), (int)(sizeof(a) / sizeof(a[0])));
    return 0;
}`,['48 16 3','48 4 12','48 12 4','12 4 3'],
`a has 12 ints: 48 bytes. a[0] is the first row, an array of 4 ints: 16 bytes. 48 / 16 = 3, the number of rows.`,
`Taking a[0] as one int. In a 2D array, a[0] is a full row.`);
nat(2,2,'ptr','The array A[1..10][1..15] is stored in column-major order. It starts at address 100 and each element has 4 bytes. What is the address of A[4][6]?','',312,
`In column-major order, full columns come first. There are (6 - 1) = 5 full columns before it, each with 10 elements, and (4 - 1) = 3 elements in the same column. 100 + (5 x 10 + 3) x 4 = 312.`,
`Forgetting that the index starts at 1, or using the row-major formula. C itself uses row-major order and starts at 0, but questions can ask for other layouts.`,
{chk:R`int main(void){int i,j,ad=100;for(j=1;j<=15;j++)for(i=1;i<=10;i++){if(i==4&&j==6)printf("%d",ad);ad+=4;}return 0;}`,out:'312'});
nat(2,3,'ptr','The array int a[3][4][5] starts at address 1000 and an int has 4 bytes. What is the address of a[1][2][3]?','',1132,
`Offset = 1 x (4 x 5) + 2 x 5 + 3 = 33 elements. 1000 + 33 x 4 = 1132.`,
`Multiplying the first index by 3. The first size is never used in the address formula.`,
{chk:R`int main(void){static int a[3][4][5];printf("%d",1000+(int)((char*)&a[1][2][3]-(char*)a));return 0;}`,out:'1132'});
msq(1,2,'ptr','int a[5][6] is declared, and i and j are valid indexes. Which expressions have the same value as a[i][j]?','',[
'**(*(a + i) + j)','**(a[i] + j)','*(*(a + i))[j]','!*(a + i + j)'],
`a[i] is the same as *(a + i), and x[j] is the same as *(x + j). Use this rule for each index and you get the first three. *(a + i + j) is the row a[i + j], not one int.`,
`Forgetting that the first * gives a row and not a number.`,
{chk:R`int main(void){int a[5][6];int i=1,j=2,k;for(k=0;k<30;k++)a[k/6][k%6]=k;
printf("%d%d%d%d",*(*(a+i)+j)==a[i][j],*(a[i]+j)==a[i][j],(*(a+i))[j]==a[i][j],(void*)*(a+i+j)==(void*)&a[i][j]);return 0;}`,bits:1});
mcq(2,3,'func','What does this function return for an array a with n >= 1 elements?',R`int f(int a[], int n) {
    int i, x = a[0], y = a[0];
    for (i = 1; i < n; i++) {
        x = (x + a[i] > a[i]) ? x + a[i] : a[i];
        y = (x > y) ? x : y;
    }
    return y;
}`,['The largest sum of a continuous part of the array','The sum of all positive elements','The largest element','The largest sum of two neighbours'],
`x is the best sum of a part that ends at position i. It either extends the old part or starts again at a[i]. y remembers the best x. This is Kadane's algorithm.`,
`Testing only with positive numbers. Use a mix such as {-2, 3, -1, 4}: f returns 6, but the sum of the positive elements is 7.`,
{chk:R`@@
int main(void){int a[]={-2,3,-1,4},b[]={-5,-2,-9},c[]={2,-9,3,1};printf("%d %d %d",f(a,4),f(b,3),f(c,4));return 0;}`,out:'6 -2 4'});
mcq(2,2,'out','',R`int main(void) {
    int a[5] = {1, 2, 3, 4, 5};
    int i;
    for (i = 1; i < 5; i++)
        a[i] = a[i] + a[i - 1];
    for (i = 4; i > 0; i--)
        a[i] = a[i] - a[i - 1];
    for (i = 0; i < 5; i++) printf("%d ", a[i]);
    return 0;
}`,['1 2 3 4 5 ','1 3 6 10 15 ','1 2 4 7 11 ','5 4 3 2 1 '],
`The first loop makes running sums: 1 3 6 10 15. The second loop goes from the end and subtracts the left neighbour, which is not changed yet: 15-10, 10-6, 6-3, 3-1. This gives back the original array.`,
`Running the second loop from left to right. The direction is important, because each step reads its left neighbour.`);
mcq(1,1,'out','',R`int main(void) {
    int a[] = {10, 20, 30, 40};
    int i = 1;
    printf("%d %d", 2[a], a[i + 1] - i[a]);
    return 0;
}`,['30 10','30 20','20 10','Compile error'],
`x[y] means *(x + y), and addition works in both orders. So 2[a] is a[2] = 30, and i[a] is a[1] = 20. a[2] - a[1] = 10.`,
`Calling 2[a] a syntax error. It looks strange, but it is valid C.`);
};

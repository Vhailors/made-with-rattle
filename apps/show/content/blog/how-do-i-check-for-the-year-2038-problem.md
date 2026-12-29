---
title: How do I check for the year 2038 problem?
description: Four checks that only read, for programs, databases, disks and file formats, with the commands we ran and the date on which each kind of clock ends.
published: 2026-12-30
answer: Look for every place that stores a time as a signed 32-bit count of seconds, because that number runs out on 19 January 2038. Check the program, the database, the disk and the file formats one by one, since a 64-bit computer can still hold 32-bit dates.
picture:
  src: /media/blog/how-do-i-check-for-the-year-2038-problem.webp
  alt: Table of five ways to store a time and the last date each can hold, from 19 January 2038 for signed 32-bit seconds to July 2486 for XFS with bigtime
  caption: The last date that common ways of storing a time can hold.
  width: 1600
  height: 1200
product:
  name: Raijuna
  url: https://www.raijuna.com
  line: Raijuna is a security research lab that assesses web applications and APIs by hand.
sources:
  - label: The GNU C Library manual, Feature Test Macros
    url: https://sourceware.org/glibc/manual/latest/html_node/Feature-Test-Macros.html
    date: 2026-12-25
  - label: Debian 13 release notes, 64-bit time_t ABI transition
    url: https://www.debian.org/releases/trixie/release-notes/whats-new.en.html
    date: 2026-12-25
  - label: Microsoft Learn, time, _time32, _time64
    url: https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/time-time32-time64
    date: 2026-12-25
  - label: MySQL 8.4 Reference Manual, The DATE, DATETIME, and TIMESTAMP Types
    url: https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/datetime.html
    date: 2026-12-25
  - label: MariaDB documentation, TIMESTAMP
    url: https://mariadb.com/docs/server/reference/data-types/date-and-time-data-types/timestamp
    date: 2026-12-25
  - label: Linux kernel documentation, ext4 index nodes
    url: https://docs.kernel.org/filesystems/ext4/inodes.html
    date: 2026-12-25
  - label: mkfs.xfs(8) manual page
    url: https://man7.org/linux/man-pages/man8/mkfs.xfs.8.html
    date: 2026-12-25
---

## Why 19 January 2038?

Many computers count time in seconds since 1 January 1970. A signed 32-bit number can count to 2,147,483,647. Added to that first day, it gives 03:14:07 UTC on 19 January 2038. One second later the number no longer fits. If it wraps round to its lowest value, the date it stands for is 13 December 1901.

The problem is a kind of number, not a kind of computer. So the check is a search for that number. Everything below only reads; leave running machines as they are.

## 1. Is the program's clock 32 bits wide?

In C, the type for a time is called `time_t`. Compile this with the same compiler and options as your program:

```c
#include <stdio.h>
#include <time.h>
int main(void) { printf("time_t: %zu bits\n", 8 * sizeof(time_t)); }
```

On 25 December 2026 we asked GCC 13.3 on x86 Linux for the width in three ways:

| Build | Width of `time_t` |
|---|---|
| 64-bit | 64 bits |
| 32-bit, with `-m32` | 32 bits |
| 32-bit, with `-m32 -D_FILE_OFFSET_BITS=64 -D_TIME_BITS=64` | 64 bits |

So a 32-bit program can be safe, but on this system only when it was built that way. The [GNU C library's manual](https://sourceware.org/glibc/manual/latest/html_node/Feature-Test-Macros.html) describes the two settings in the last row and says that 32-bit `time_t` "stops working in the year 2038".

If you have only the finished program on Linux, `file ./program` says whether it is a 32-bit or a 64-bit executable. A 32-bit answer means: ask whoever built it about `_TIME_BITS`.

Two systems to know about:

- **Debian 13** [uses a 64-bit `time_t`](https://www.debian.org/releases/trixie/release-notes/whats-new.en.html) on every architecture except i386.
- **Windows** programs get a 64-bit `time_t` unless the build sets `_USE_32BIT_TIME_T`. [Microsoft advises against it](https://learn.microsoft.com/en-us/cpp/c-runtime-library/reference/time-time32-time64), and does not allow it on 64-bit platforms.

## 2. Does the database hold 32-bit times?

This check matters even when every program is 64-bit.

- **MySQL 8.4:** a `TIMESTAMP` column [ends at 03:14:07 UTC on 19 January 2038](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/datetime.html). A `DATETIME` column goes to the year 9999. The table `INFORMATION_SCHEMA.COLUMNS` lists the type of each column.
- **MariaDB:** on 64-bit platforms `TIMESTAMP` [reaches 7 February 2106](https://mariadb.com/docs/server/reference/data-types/date-and-time-data-types/timestamp) from Community Server 11.5 and Enterprise Server 11.4 on. On 32-bit platforms it still ends in 2038.
- **Any database:** look for whole-number columns that hold seconds. A signed 32-bit `INT` has the same end date, and its name may be the only clue.

Dates in the future fail earlier than the clock does. A loan, a certificate or a subscription that ends after January 2038 needs the larger range today.

## 3. Can the disk store later dates?

File systems keep times for each file. On Linux, ext4 and XFS each have an old and a new form.

**ext4.** Read the inode size:

```sh
sudo tune2fs -l /dev/sdXN | grep 'Inode size'
```

An answer of 256 is good: [the kernel's documentation](https://docs.kernel.org/filesystems/ext4/inodes.html) puts the end in May 2446. An answer of 128 is not. We made an empty test image with that size, and version 1.47.0 of the tool warned: "128-byte inodes cannot handle dates beyond 2038 and are deprecated".

**XFS.** Run `xfs_info` on the mount point and look for `bigtime`. With `bigtime=1`, file times [reach July 2486](https://man7.org/linux/man-pages/man8/mkfs.xfs.8.html). With 0 they end in January 2038. A new test image from version 6.6.0 had it switched on.

## 4. Do files and messages carry a 4-byte time?

A file format or a network message can fix the width of its clock for good. Read its description, and look for "32-bit", "4 bytes" or `int32` beside a time.

A quick test shows what such a field does with a later date. In Python, `struct.pack('<i', 2**31)` asks for the first second that does not fit. We got this error:

```text
'i' format requires -2147483648 <= number <= 2147483647
```

Python stops there. A small C program did not: it put the same number into an `int32_t`, got -2147483648 and went on without an error.

If the field is unsigned, it lasts longer: to 06:28:15 UTC on 7 February 2106.

## What does a clean result prove?

Only that the places you looked at are safe. A device or a library that gives no answer is still an open question.

One exhibit in this hall, [the 2038 clock](/#clock-2038), follows the same rule. It sorts checked machines into three groups: living, gone and silent. A machine that gives no answer is silent, and silent never counts as gone. Keep that third group in your own list too, because it is the work that is left.

PART Getting started

@@@ tour | Your first network | Build two PCs and a switch, then watch a message travel between them.
## What Packet Tracer is

Packet Tracer is a network simulator from Cisco. You place routers, switches and PCs on a blank area, connect them with cables and configure them almost like real equipment. Nothing you do can break a real network, so experiment freely.

It is a **simplified** model. Some real Cisco commands do not exist in it. This course only uses commands that are in the command list that came with your copy of Packet Tracer.

## The screen

| Area | What you do there |
|---|---|
| Workspace (the large middle area) | Build the network |
| Component box (bottom left) | Pick routers, switches, end devices and cables. Hover over an icon to see its name, or type a name in its search field |
| Common tools bar | Select, inspect, delete, add a note, send a simple PDU (an envelope icon) |
| Logical / Physical tabs | Logical shows the diagram. Physical shows rooms and racks. Stay in Logical |
| Realtime / Simulation (bottom right) | Realtime runs normally. Simulation lets you step through every packet |

Click a device to open it. The tabs you will use most:

- **Physical**: the case, the power switch and add-on modules.
- **Config**: a form for simple settings.
- **CLI**: the command line of a router or switch.
- **Desktop**: on a PC, holds IP Configuration, Command Prompt, Web Browser and more.
- **Services**: on a server, holds DHCP, DNS, HTTP and others.

## Two modes

In **Realtime** the network behaves like a real one. In **Simulation** time stands still until you press the play or step button, and every message appears as an envelope. Click an envelope to see what is inside it, layer by layer.

Link lights tell you the state of each cable end:

| Light | Meaning |
|---|---|
| Green triangle | The link is up |
| Red triangle | The link is down. The port is off or the cable is wrong |
| Amber circle | A switch is still checking for loops. Wait about 30 seconds, or press Fast Forward Time |

> Save often with Ctrl+S. Keep one `.pkt` file per lab, named after the lab, such as `lab-01-1.pkt`.

:::quiz
You connected a PC to a switch. The light on the switch side is amber. Is something wrong?
:::answer
No. The switch waits before it uses a new link, in case the link creates a loop. This is called spanning tree, and it has its own lesson later. The light turns green by itself.
:::

=== Two PCs and a switch | 1
Build the smallest useful network and prove that it works.
--- topo
node S1 2960 400 90
node PC1 pc 190 230
node PC2 pc 610 230
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
--- addr
PC1 192.168.1.11/24 -
PC2 192.168.1.12/24 -
--- steps
1. Place one **2960** switch and two **PC** devices. Rename them by clicking the label under each one.
2. Connect them with **Copper Straight-Through** cables, using the ports shown in the diagram.
3. Open PC1, then **Desktop**, **IP Configuration**. Type the address and mask from the table. Leave the gateway empty.
4. Do the same on PC2.
5. Open PC1, then **Desktop**, **Command Prompt**. Type `ping 192.168.1.12`.
--- test
- All four link lights are green.
- The ping shows four replies and 0% loss.
- Switch to Simulation, ping again and step through it. You can see the envelope go to PC2 and come back.
--- hint
Request timed out usually means a typing mistake in one of the two addresses. Compare both PCs with the table. The mask is the same on both.
--- reach
PC1 PC2 icmp yes

@@@ how | How data moves | MAC addresses, IP addresses, ARP, and what a switch does with a frame.
## Layers

Sending data is split into jobs, and each job is a **layer**. A layer only talks to the layers directly above and below it.

| OSI layer | Job | Example | Data is called |
|---|---|---|---|
| 7 Application, 6 Presentation, 5 Session | What the program says | HTTP, DNS | Data |
| 4 Transport | Which program, and reliability | TCP, UDP, port numbers | Segment |
| 3 Network | From one network to another | IP, routers | Packet |
| 2 Data link | To the next device on this link | Ethernet, MAC addresses, switches | Frame |
| 1 Physical | Signals | Cables, radio | Bits |

When a PC sends a web request, each layer wraps the one above. The segment goes inside a packet, and the packet goes inside a frame. This is **encapsulation**. The receiver unwraps it in reverse.

The TCP/IP model used in practice has four layers: Application (5 to 7), Transport (4), Internet (3) and Network Access (1 and 2).

## Two kinds of address

- A **MAC address** is built into the network card, such as `0060.5C1A.22B3`. It is only used on the local link.
- An **IP address** is assigned by you or by a server, such as `192.168.1.11`. It is used all the way from sender to receiver.

Think of a letter. The IP address is the final address on the envelope. The MAC address is the name of the next courier. The courier changes at every stop, and the final address does not.

## ARP

PC1 knows the IP address of PC2 but needs its MAC address to build a frame. It uses **ARP**:

1. PC1 asks everyone on the link: who has 192.168.1.12?
2. PC2 answers: I do, and this is my MAC address.
3. PC1 saves the answer in its ARP table and sends the real data.

This is why the first ping sometimes times out while the next ones work: ARP was still finding the address.

## What a switch does

A switch learns by looking at the **source** MAC address of every frame and remembering the port it came in on. Then it looks at the **destination** MAC address:

- **Known**: it sends the frame out of that one port.
- **Unknown or broadcast** (`FFFF.FFFF.FFFF`): it sends the frame out of every other port. This is called **flooding**.

See the table on a switch with this command:

```exec 2960
show mac address-table
```

## TCP and UDP

| | TCP | UDP |
|---|---|---|
| Connection | Sets one up first (SYN, SYN-ACK, ACK) | None |
| Lost data | Sent again | Not noticed |
| Used for | Web, email, SSH, files | DNS, DHCP, voice, video |

A **port number** says which program the data is for. Learn these: FTP 20 and 21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67 and 68, TFTP 69, HTTP 80, POP3 110, HTTPS 443.

:::quiz
PC1 sends a packet to a web server three routers away. Whose MAC address is the destination of the frame when it leaves PC1?
:::answer
The MAC address of the first router, which is the default gateway of PC1. A MAC address only matters on the local link. The destination **IP** address is the server the whole way.
:::

=== Watch ARP happen | 1
Slow the network down and see each step with your own eyes.
--- topo
node S1 2960 400 90
node PC1 pc 160 240
node PC2 pc 400 240
node PC3 pc 640 240
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link PC3 Fa0 S1 Fa0/3
--- addr
PC1 192.168.1.11/24 -
PC2 192.168.1.12/24 -
PC3 192.168.1.13/24 -
--- steps
1. Build the network and set the addresses. Wait for green lights.
2. On PC1, open the Command Prompt and type `arp -d` to empty the ARP table, then `arp -a` to check it is empty.
3. Click **Simulation**. Choose **Edit Filters** and show only **ARP** and **ICMP**.
4. On PC1, type `ping 192.168.1.12`. Step forward one event at a time.
5. Before each step, predict where the envelope goes next.
6. Return to Realtime. Type `arp -a` on PC1 and `show mac address-table` in the CLI of S1, after typing `enable`.
--- test
- The ARP request reaches PC2 **and** PC3, and PC3 ignores it.
- The ARP reply goes only to PC1.
- The ping itself never reaches PC3.
- `arp -a` on PC1 now lists 192.168.1.12.
--- hint
If the ping goes out with no ARP before it, the table was not empty. Type `arp -d` again and repeat. Too many events on the list means the filter still shows everything.
--- reach
PC1 PC2 icmp yes
PC1 PC3 icmp yes

@@@ cables | Devices, ports and cables | Which device does which job, how ports are named, and how to add a module.
## The main devices

| Device | Job | Model used in this course |
|---|---|---|
| Switch (layer 2) | Connects devices **inside** one network, using MAC addresses | 2960-24TT |
| Router | Connects **different** networks, using IP addresses | 2911 |
| Multilayer switch (layer 3) | A switch that can also route | 3560-24PS |
| Wireless router, access point | Connects phones and laptops by radio | Home Router |
| Server | Offers services: web, DNS, DHCP, email | Server-PT |

A hub is an old device that repeats everything to everyone. Packet Tracer has one so you can see why switches replaced it.

## Port names

`GigabitEthernet0/1` means a gigabit port, slot 0, port 1. You can shorten it to `g0/1`. A 2960 has `FastEthernet0/1` to `0/24` and `GigabitEthernet0/1` to `0/2`. A 2911 has `GigabitEthernet0/0` to `0/2`.

**Switch ports are on by default. Router ports are off by default.** You turn a router port on with `no shutdown`. Forgetting this is the most common beginner mistake.

## Cables

| Cable | Use it between |
|---|---|
| Copper straight-through | Different kinds: PC to switch, switch to router |
| Copper cross-over | Same kinds: switch to switch, PC to PC, router to router, and also PC to router |
| Serial DCE / DTE | Two router serial ports, an older kind of long distance link |
| Fiber | Fiber ports, for long distances |
| Console (light blue) | The RS-232 port of a PC to the console port of a router or switch, for configuring it |

Many modern ports detect the cable type and fix it by themselves (auto-MDIX). In Packet Tracer, use the correct cable anyway. The lightning icon picks one automatically, but then you do not control which port is used.

## Adding a module

A 2911 has no serial ports until you add a card:

1. Open the router and stay on the **Physical** tab.
2. Click the power switch to turn the router **off**.
3. Drag **HWIC-2T** into an empty small slot.
4. Turn the power back on.

The new ports are named after the slot, such as `Serial0/0/0`. Check the exact names in the **Config** tab. Turning a router off loses any configuration you did not save.

On a serial link, one end is the **DCE** and sets the speed with `clock rate`. It is the end you click first when you use the Serial DCE cable, and it shows a small clock.

:::quiz
You need to connect a PC directly to a router, with no switch. Which cable?
:::answer
Cross-over. A PC and a router both send on the same pair of wires, so the wires must cross. That makes them the "same kind" for cabling purposes.
:::

=== Cable it right | 1
Connect each pair with the correct cable, add serial ports to two routers, and use a console cable.
--- topo
node R1 2911 230 90
node R2 2911 570 90
node S1 2960 230 240
node S2 2960 570 240
node PC1 pc 70 340
node PC2 pc 730 340
link R1 S0/0/0 R2 S0/0/0
link R1 G0/0 S1 G0/1
link R2 G0/0 S2 G0/1
link S1 G0/2 S2 G0/2
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S2 Fa0/1
--- noaddr
--- steps
1. Place the devices. On R1 and R2, turn the power off, add an **HWIC-2T**, and turn the power on.
2. Connect every link. Decide on the cable yourself before you look at the hint.
3. Add a **console** cable from the RS 232 port of PC1 to the Console port of S1.
4. On PC1, open **Desktop**, **Terminal** and click OK. Press Enter.
--- test
- The PC and switch links turn green.
- The router links stay **red**. That is correct, because router ports are off until you turn them on.
- The Terminal on PC1 shows the `Switch>` prompt.
--- hint
Straight-through: router to switch and PC to switch. Cross-over: S1 to S2. Serial DCE: R1 to R2. If your serial ports have another name, you used another slot. That is fine here.

@@@ ipv4 | IPv4 addresses and masks | Read an address, find its network, and know when two PCs need a router.
## 32 bits in four parts

An IPv4 address is 32 bits, written as four numbers from 0 to 255. Each number is 8 bits. The bit values are always the same:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |

128 + 64 = **192**. To go the other way, subtract the largest value that fits, again and again. For 168: 128 (40 left), 32 (8 left), 8 (0 left), so `10101000`.

## The mask splits the address

The **subnet mask** says which part is the network and which part is the host. In `192.168.1.11` with mask `255.255.255.0`, the first three numbers are the network and the last one is the host.

`/24` is the short form. It means the first 24 bits of the mask are 1.

| Prefix | Mask | Addresses | Usable hosts |
|---|---|---|---|
| /8 | 255.0.0.0 | 16,777,216 | 16,777,214 |
| /16 | 255.255.0.0 | 65,536 | 65,534 |
| /24 | 255.255.255.0 | 256 | 254 |
| /30 | 255.255.255.252 | 4 | 2 |

Two addresses in every network are reserved:

- The **network address**, with all host bits 0, such as `192.168.1.0`.
- The **broadcast address**, with all host bits 1, such as `192.168.1.255`.

## Same network or not?

Before sending, a PC compares its own network with the network of the destination.

- **Same network**: it sends directly, using ARP.
- **Different network**: it sends to the **default gateway**, which is the router's address on this network.

So two PCs on one switch with addresses in different networks cannot talk, even though the cables are fine.

## Special ranges

| Range | Meaning |
|---|---|
| 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 | **Private**. Free to use inside, not routed on the internet |
| 127.0.0.0/8 | This computer itself (loopback) |
| 169.254.0.0/16 | The PC asked for an address by DHCP and got no answer |
| 224.0.0.0 to 239.255.255.255 | Multicast, one sender to a group |

:::quiz
PC1 is 10.1.5.20/16 and PC2 is 10.1.200.7/16. Do they need a router to talk?
:::answer
No. With /16 the network part is only `10.1`, and it is the same for both. With /24 they would be in different networks and would need one.
:::

=== Find the four mistakes | 2
Someone set these PCs up in a hurry. All five should be able to ping each other in network 192.168.10.0/24. Four of them have a mistake.
--- topo
node S1 2960 400 80
node PC1 pc 80 240
node PC2 pc 240 240
node PC3 pc 400 240
node PC4 pc 560 240
node PC5 pc 720 240
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link PC3 Fa0 S1 Fa0/3
link PC4 Fa0 S1 Fa0/4
link PC5 Fa0 S1 Fa0/5
--- noaddr
--- addr
PC1 192.168.10.1/24 -
PC2 192.168.10.2/24 -
PC3 192.168.10.3/24 -
PC4 192.168.10.4/24 -
PC5 192.168.10.5/24 -
--- steps
1. Enter these addresses exactly, mistakes included. **Write down what you think is wrong before you test.**
   PC1: `192.168.10.1`, mask `255.255.255.0`.
   PC2: `192.168.1.2`, mask `255.255.255.0`.
   PC3: `192.168.10.3`, mask `255.255.255.252`.
   PC4: `192.168.10.255`, mask `255.255.255.0`.
   PC5: `192.168.10.1`, mask `255.255.255.0`.
2. From PC1, ping the others and compare the results with your guess. Packet Tracer may refuse some values, and that is a clue.
3. Fix each PC so that its last number matches its name.
--- test
- PC1 can ping .2, .3, .4 and .5.
- PC5 can ping PC3.
- You can explain each mistake in one sentence.
--- hint
Check four things for each PC: is it in the right network, is the mask the same, is it a reserved address, and is it already used by someone else?
--- answer
- **PC2** is in network 192.168.1.0, not 192.168.10.0.
- **PC3** has a /30 mask, so it believes its network is only .0 to .3. It answers PC1 but cannot reach .4 or .5 directly.
- **PC4** uses the broadcast address of the network.
- **PC5** has the same address as PC1.

The correct addresses are 192.168.10.1 to 192.168.10.5, all with mask 255.255.255.0.
--- reach
PC1 PC5 icmp yes
PC5 PC3 icmp yes

@@@ subnet | Subnetting | Cut one network into smaller ones with a method that works every time.
## Why

One /24 for 254 hosts is wasteful if a department has 20 PCs. It also puts everyone in one broadcast domain. **Subnetting** borrows host bits to make more, smaller networks.

## The block size method

Memorise this row. It covers every subnet inside one number:

| Prefix | /25 | /26 | /27 | /28 | /29 | /30 |
|---|---|---|---|---|---|---|
| Last number of the mask | 128 | 192 | 224 | 240 | 248 | 252 |
| Block size | 128 | 64 | 32 | 16 | 8 | 4 |
| Usable hosts | 126 | 62 | 30 | 14 | 6 | 2 |

**Block size = 256 minus the mask number.** Subnets start at multiples of the block size.

Example: what network is `192.168.10.77/27` in?

1. /27 means mask 224, so the block size is 32.
2. Multiples of 32: 0, 32, 64, 96. The address 77 is between 64 and 96.
3. **Network**: 192.168.10.64.
4. **Broadcast**: one less than the next network, so 192.168.10.95.
5. **Hosts**: everything between, .65 to .94, which is 30 hosts.

For prefixes shorter than /24, use the same method on the third number. For `172.16.45.10/20`, the mask is 255.255.240.0, so the block size is 16. The multiples are 0, 16, 32, 48, so the network is 172.16.32.0 and the broadcast is 172.16.47.255.

## How many bits?

- Need a number of **hosts**: find the smallest block that holds the hosts **plus 2**. For 50 hosts you need 52, so a block of 64, which is /26.
- Need a number of **subnets**: borrowing *n* bits gives 2 to the power *n* subnets. For 5 subnets, borrow 3 bits (8 subnets), so a /24 becomes /27.

## Practice until it is automatic

This page makes new questions for as long as you want. Aim for ten in a row without notes.

:::trainer

:::quiz
Can two PCs with addresses 10.0.0.62/26 and 10.0.0.65/26 ping each other without a router?
:::answer
No. The block size is 64, so the first is in 10.0.0.0 to .63 and the second is in 10.0.0.64 to .127.
:::

=== Four departments | 2
Split `192.168.10.0/24` into four equal subnets. Give each department one PC with the **first** usable address of its subnet. Then prove that they are separate.
--- topo
node S1 2960 400 80
node Sales pc 130 240
node HR pc 310 240
node IT pc 490 240
node Admin pc 670 240
link Sales Fa0 S1 Fa0/1
link HR Fa0 S1 Fa0/2
link IT Fa0 S1 Fa0/3
link Admin Fa0 S1 Fa0/4
--- noaddr
--- addr
Sales 192.168.10.1/26 -
HR 192.168.10.65/26 -
IT 192.168.10.129/26 -
Admin 192.168.10.193/26 -
--- steps
1. On paper, write the network, first host, last host, broadcast and mask of all four subnets.
2. Give Sales the first subnet, HR the second, IT the third and Admin the fourth.
3. Try to ping from Sales to HR.
4. Add a fifth PC to the switch, with the **last** usable address of the Sales subnet.
--- test
- Sales **cannot** ping HR, IT or Admin. They are in different networks and there is no router.
- Sales **can** ping the fifth PC.
--- hint
Four subnets means borrowing 2 bits, so /24 becomes /26. The mask is 255.255.255.192 and the block size is 64.
--- answer
| Department | Network | First host | Last host | Broadcast |
|---|---|---|---|---|
| Sales | 192.168.10.0/26 | .1 | .62 | .63 |
| HR | 192.168.10.64/26 | .65 | .126 | .127 |
| IT | 192.168.10.128/26 | .129 | .190 | .191 |
| Admin | 192.168.10.192/26 | .193 | .254 | .255 |

The fifth PC is 192.168.10.62 with mask 255.255.255.192.
--- reach
Sales HR icmp no
IT Admin icmp no

@@@ vlsm | VLSM: subnets of different sizes | Give each network only the addresses it needs.
## One size does not fit all

A company has offices with 100, 50 and 20 hosts, and a link between two routers that needs only 2 addresses. Equal subnets would either be too small for one or waste addresses on another. **VLSM** (variable length subnet masking) uses a different mask for each.

## The method: largest first

Start with `192.168.20.0/24`:

| Need | Hosts + 2 | Block | Prefix | Network | Range used |
|---|---|---|---|---|---|
| 100 hosts | 102 | 128 | /25 | 192.168.20.0 | .0 to .127 |
| 50 hosts | 52 | 64 | /26 | 192.168.20.128 | .128 to .191 |
| 20 hosts | 22 | 32 | /27 | 192.168.20.192 | .192 to .223 |
| Router link | 4 | 4 | /30 | 192.168.20.224 | .224 to .227 |

Addresses .228 to .255 are still free for growth.

Sorting from largest to smallest matters. Every subnet must start at a multiple of its own block size, and this order guarantees that they fit without gaps.

## Summaries

The reverse is **summarisation**: describing several networks with one shorter prefix. `10.1.0.0/24`, `10.1.1.0/24`, `10.1.2.0/24` and `10.1.3.0/24` together are `10.1.0.0/22`. Routers then need one route in place of four.

:::quiz
You need a subnet for exactly 30 PCs, one printer and the router's own address. Is a /27 enough?
:::answer
No. A /27 has 30 usable addresses and you need 32. Use a /26. Always count the gateway and leave room to grow.
:::

=== Plan an office | 2
Plan `172.16.50.0/24` for: Students 60 hosts, Teachers 25 hosts, Admin 10 hosts, and a router link with 2 addresses. Use the smallest subnet that fits each, largest first.
--- steps
1. Fill in a table like the one in the lesson, on paper.
2. For each network, choose the first usable address as the gateway.
3. Check that no ranges overlap.
4. Open the answer and compare. If you got it wrong, redo it with `172.16.60.0/24` and needs of 120, 28, 12 and 2.
--- test
- Every network address is a multiple of its block size.
- No two ranges overlap.
--- hint
Add 2 to each need, then round up to 64, 32, 16 or 4.
--- answer
| Network | Block | Address | Mask | Gateway | Broadcast |
|---|---|---|---|---|---|
| Students | 64 | 172.16.50.0/26 | 255.255.255.192 | .1 | .63 |
| Teachers | 32 | 172.16.50.64/27 | 255.255.255.224 | .65 | .95 |
| Admin | 16 | 172.16.50.96/28 | 255.255.255.240 | .97 | .111 |
| Router link | 4 | 172.16.50.112/30 | 255.255.255.252 | .113 | .115 |

Second round: 172.16.60.0/25, 172.16.60.128/27, 172.16.60.160/28 and 172.16.60.176/30.

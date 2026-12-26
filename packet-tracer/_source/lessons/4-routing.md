PART Routing

@@@ static | Static routes | Tell a router by hand how to reach far networks.
## A router only knows its neighbours

A router automatically knows the networks on its own interfaces. For anything further away, you must tell it, or let it learn from other routers. A **static route** is one that you type:

```ios 2911
ip route 192.168.2.0 255.255.255.0 10.0.0.2
```

Read it as: to reach network 192.168.2.0/24, send to 10.0.0.2. That address, the **next hop**, must be a router on a network that you are directly connected to.

> Routes work in one direction. The other router needs a route back. A missing return route is the most common reason that a ping fails.

## The default route

Zeros mean "anything". Use this for the way to the internet:

```ios 2911
ip route 0.0.0.0 0.0.0.0 10.0.0.2
```

It is only used when nothing more exact matches.

## How a router chooses

1. **Longest match**: a /24 beats a /16 for the same destination, always.
2. **Administrative distance**: if two sources offer the same network, the more trusted source wins.
3. **Metric**: inside one protocol, the cheapest path wins.

| Source | Code | Administrative distance |
|---|---|---|
| Connected | C | 0 |
| Static | S | 1 |
| EIGRP | D | 90 |
| OSPF | O | 110 |
| RIP | R | 120 |

In the routing table, `[110/2]` means distance 110 and metric 2.

## Floating static routes

A static route with a **higher** distance waits in the background as a backup:

```ios 2911
ip route 192.168.2.0 255.255.255.0 10.0.0.2
ip route 192.168.2.0 255.255.255.0 10.0.1.2 5
```

The second route has distance 5. It is not in the table until the first one disappears.

:::quiz
A router has routes to 10.0.0.0/8 through A and to 10.1.1.0/24 through B. Where does a packet for 10.1.1.50 go? And one for 10.2.0.1?
:::answer
10.1.1.50 matches both, and /24 is longer, so it goes to B. 10.2.0.1 matches only the /8, so it goes to A.
:::

=== Three routers in a row | 2
Connect three networks with static routes. The two outer routers use a default route.
--- topo
node R1 2911 170 90
node R2 2911 400 90
node R3 2911 630 90
node PC1 pc 170 250
node PC2 pc 400 250
node PC3 pc 630 250
link R1 G0/1 R2 G0/1
link R2 G0/2 R3 G0/2
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
link PC3 Fa0 R3 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
PC3 192.168.3.10/24 192.168.3.1
--- steps
1. Configure the names and all interfaces. Check that each router can ping the next one.
2. On R1 and R3, add a **default route** toward R2.
3. On R2, add one exact route to each outer network.
--- test
- PC1 can ping PC3, and PC3 can ping PC2.
- `show ip route` on R1 shows a line that starts with `S*`.
- Remove the route to 192.168.3.0 from R2. PC1 can no longer reach PC3. In Simulation mode, see where the packet dies, then put the route back.
--- hint
PCs connect directly to routers here, so use cross-over cables. R2 is in the middle, so it needs routes in both directions.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 10.0.12.2
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.23.1 255.255.255.252
 no shutdown
exit
ip route 192.168.1.0 255.255.255.0 10.0.12.1
ip route 192.168.3.0 255.255.255.0 10.0.23.2
--- config R3
hostname R3
interface gigabitEthernet 0/0
 ip address 192.168.3.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.23.2 255.255.255.252
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 10.0.23.1
--- reach
PC1 PC3 icmp yes
PC3 PC2 icmp yes
PC2 PC1 icmp yes

=== A backup link | 3
Two routers have a fast gigabit link and a slow serial link. Use the serial link only when the fast one fails.
--- topo
node R1 2911 230 100
node R2 2911 570 100
node PC1 pc 100 250
node PC2 pc 700 250
link R1 G0/1 R2 G0/1
link R1 S0/0/0 R2 S0/0/0
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
--- steps
1. Add an **HWIC-2T** to both routers (power off first). Connect the serial cable with the DCE end at R1.
2. Configure all interfaces. On the DCE end, set `clock rate 64000`.
3. On both routers, add the main route over the gigabit link.
4. On both routers, add the same route over the serial link with distance **5**.
--- test
- `show ip route static` shows only the route over the gigabit link.
- PC1 can ping PC2.
- Turn off G0/1 on R1. The serial route appears by itself and the ping works again. `tracert` shows the other path.
--- hint
If the serial link stays down, check for the clock rate on the DCE side and `no shutdown` on both sides. `show controllers serial 0/0/0` says which side is DCE.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
interface serial 0/0/0
 ip address 10.0.1.1 255.255.255.252
 clock rate 64000
 no shutdown
exit
ip route 192.168.2.0 255.255.255.0 10.0.0.2
ip route 192.168.2.0 255.255.255.0 10.0.1.2 5
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
interface serial 0/0/0
 ip address 10.0.1.2 255.255.255.252
 no shutdown
exit
ip route 192.168.1.0 255.255.255.0 10.0.0.1
ip route 192.168.1.0 255.255.255.0 10.0.1.1 5
--- reach
PC1 PC2 icmp yes
PC1 PC2 icmp yes without R1 G0/1 R2 G0/1

@@@ ospf | OSPF | Routers that tell each other about their networks.
## Why dynamic routing

With 3 routers, static routes are fine. With 30 it is hopeless, and nothing adapts when a link fails. A **routing protocol** lets routers share what they know and find new paths by themselves.

**OSPF** (Open Shortest Path First) is an open standard and the one to know best. Each router describes its links to all others. Every router then holds the same map and calculates the cheapest path on its own. This is a **link-state** protocol.

## Configuration

```ios 2911
router ospf 1
 router-id 1.1.1.1
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 passive-interface gigabitEthernet 0/0
```

- The **1** is a process number. It only matters on this router and does not have to match the others.
- The **router ID** names the router. Set it by hand so the output is easy to read.
- `network` means: turn OSPF on for interfaces whose address falls in this range.
- `0.0.0.255` is a **wildcard mask**, the opposite of a subnet mask. Subtract each number of the mask from 255. A /30 (255.255.255.252) gives `0.0.0.3`.
- **Area 0** is the backbone. Small networks use only this one.
- `passive-interface` advertises the network but sends no OSPF messages into it. Use it toward PCs.

## Neighbours

Routers must become neighbours before they share anything. These have to match on both ends: the subnet and mask, the area, the hello and dead timers (10 and 40 seconds on Ethernet), and the authentication. The router IDs must be **different**.

```exec 2911
show ip ospf neighbor
show ip route ospf
show ip protocols
```
```out
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/DR         00:00:35    10.0.12.2       GigabitEthernet0/1
```

**FULL** is what you want. On an Ethernet network OSPF chooses a **DR** (designated router) and a backup, so that not every router has to talk to every other. The highest priority wins, then the highest router ID.

## Cost

The metric is the sum of the costs along the path. The default cost is 100 divided by the speed in Mbps, but never less than 1. So 100 Mbps and 1 Gbps both cost 1, and OSPF cannot tell them apart. Correct this on **every** router:

```ios 2911
router ospf 1
 auto-cost reference-bandwidth 1000
```

Or set one interface by hand:

```ios 2911
interface gigabitEthernet 0/1
 ip ospf cost 50
```

## Share the way out

The router with the internet connection can give its default route to everyone:

```ios 2911
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 1
 default-information originate
```

The others then show it as `O*E2`.

:::quiz
Two routers are cabled correctly and can ping each other, but `show ip ospf neighbor` is empty. Name three things to check.
:::answer
Any three of these: a wrong `network` line or wildcard, different areas, one side being a passive interface, different masks on the link, different timers, or the same router ID on both.
:::

=== OSPF triangle | 2
Three routers, each with a LAN, and links between all of them. Let OSPF do the work.
--- topo
node R1 2911 400 60
node R2 2911 190 200
node R3 2911 610 200
node PC1 pc 640 60
node PC2 pc 190 340
node PC3 pc 610 340
link R1 G0/1 R2 G0/1
link R1 G0/2 R3 G0/1
link R2 G0/2 R3 G0/2
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
link PC3 Fa0 R3 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
PC3 192.168.3.10/24 192.168.3.1
--- steps
1. Configure all interfaces and check each link with a ping.
2. Start OSPF process 1 on every router, with router IDs 1.1.1.1, 2.2.2.2 and 3.3.3.3.
3. Add one `network` line for each connected network, all in area 0. Work out the wildcards yourself.
4. Make G0/0 passive on every router.
--- test
- Each router shows two neighbours in state FULL.
- All PCs can ping each other.
- `tracert` from PC1 to PC2 goes straight over the R1 to R2 link. Turn that link off, wait a moment, and run it again: it now goes through R3.
--- hint
The wildcard for /24 is 0.0.0.255 and for /30 it is 0.0.0.3. Use `show ip protocols` to see which networks a router is advertising.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.13.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 1.1.1.1
 passive-interface gigabitEthernet 0/0
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 network 10.0.13.0 0.0.0.3 area 0
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.23.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 passive-interface gigabitEthernet 0/0
 network 192.168.2.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 network 10.0.23.0 0.0.0.3 area 0
--- config R3
hostname R3
interface gigabitEthernet 0/0
 ip address 192.168.3.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.13.2 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.23.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 3.3.3.3
 passive-interface gigabitEthernet 0/0
 network 192.168.3.0 0.0.0.255 area 0
 network 10.0.13.0 0.0.0.3 area 0
 network 10.0.23.0 0.0.0.3 area 0
--- reach
PC1 PC2 icmp yes
PC2 PC3 icmp yes
PC1 PC2 icmp yes without R1 G0/1 R2 G0/1

=== One way to the internet | 3
R1 connects to the provider. Share its default route with R2 through OSPF.
--- topo
node ISP 2911 140 100
node R1 2911 370 100
node R2 2911 600 100
node WEB server 140 250
node PC1 pc 370 250
node PC2 pc 600 250
link ISP G0/1 R1 G0/1
link R1 G0/2 R2 G0/2
link WEB Fa0 ISP G0/0
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
--- addr
WEB 198.51.100.10/24 198.51.100.1
PC1 172.16.1.10/24 172.16.1.1
PC2 172.16.2.10/24 172.16.2.1
--- steps
1. Configure all interfaces. ISP does **not** run OSPF. It gets one static route back: `172.16.0.0 255.255.0.0`.
2. On R1 and R2, run OSPF in area 0 for the 172.16 LANs and the link between them, with router IDs 1.1.1.1 and 2.2.2.2 and passive LANs.
3. On R1, add a default route toward ISP and share it through OSPF.
4. On R1 and R2, set the reference bandwidth to 1000.
--- test
- `show ip route` on R2 has a line that starts with `O*E2`.
- PC2 can ping 198.51.100.10.
- R1 has no OSPF neighbour on G0/1.
--- hint
Do not add the 203.0.113.0 network to OSPF. R2 does not need to know it, because its default route already points to R1.
--- config ISP
hostname ISP
interface gigabitEthernet 0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
exit
ip route 172.16.0.0 255.255.0.0 203.0.113.2
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 172.16.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.2 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.12.1 255.255.255.252
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 1
 router-id 1.1.1.1
 passive-interface gigabitEthernet 0/0
 auto-cost reference-bandwidth 1000
 network 172.16.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 default-information originate
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 172.16.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.12.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 passive-interface gigabitEthernet 0/0
 auto-cost reference-bandwidth 1000
 network 172.16.2.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
--- reach
PC2 WEB icmp yes
PC1 PC2 icmp yes
WEB PC2 icmp yes

@@@ eigrp | RIP and EIGRP | Two more routing protocols you will meet.
## Two families

| | RIP v2 | EIGRP | OSPF |
|---|---|---|---|
| Type | Distance vector | Advanced distance vector | Link state |
| Metric | Hops, at most 15 | Bandwidth and delay | Cost, from bandwidth |
| Distance | 120 | 90 | 110 |
| After a failure | Slow, can take minutes | Very fast | Fast |
| Found in | Old or tiny networks, and lessons | All-Cisco networks | Almost everywhere |

A **distance vector** router knows only what its neighbours say: network X is 3 steps away, through me. It has no map.

## RIP version 2

```ios 2911
router rip
 version 2
 no auto-summary
 network 192.168.1.0
 network 10.0.0.0
```

RIP takes the whole **classful** network, so you type `10.0.0.0` for any 10.x.x.x interface. Without `no auto-summary`, RIP shortens your subnets to these old classes, and split networks break.

## EIGRP

```ios 2911
router eigrp 100
 no auto-summary
 network 192.168.1.0 0.0.0.255
 network 10.0.12.0 0.0.0.3
 passive-interface gigabitEthernet 0/0
```

The **100** is the autonomous system number. Here it **must match** on all routers, unlike the OSPF process number.

EIGRP keeps a backup path ready when it can prove that the path has no loop:

- **Successor**: the best path, in the routing table.
- **Feasible successor**: the backup, kept in the topology table and used at once if the best one fails.

```exec 2911
show ip eigrp neighbors
show ip eigrp topology
show ip route eigrp
```

EIGRP routes have the letter **D** in the routing table, because E was already taken by another protocol.

:::quiz
A router learns network 192.168.5.0/24 from RIP with 1 hop and from OSPF with cost 200. Which route is used?
:::answer
OSPF. The router compares administrative distance first, and 110 beats 120. Metrics of different protocols are never compared.
:::

=== EIGRP between two offices | 2
Connect two offices with EIGRP in autonomous system 100.
--- topo
node R1 2911 230 90
node R2 2911 570 90
node PC1 pc 230 250
node PC2 pc 570 250
link R1 G0/1 R2 G0/1
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
--- steps
1. Configure the interfaces.
2. Run EIGRP 100 on both routers for the LAN and the link, with exact wildcards.
3. Make the LAN interfaces passive.
4. Extra: remove EIGRP with `no router eigrp 100` and build the same with RIP version 2. Compare the routing tables.
--- test
- `show ip eigrp neighbors` lists the other router.
- `show ip route` shows a line that starts with `D`.
- PC1 can ping PC2.
--- hint
If the neighbour does not appear, compare the AS number on both routers.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
router eigrp 100
 passive-interface gigabitEthernet 0/0
 network 192.168.1.0 0.0.0.255
 network 10.0.12.0 0.0.0.3
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
router eigrp 100
 passive-interface gigabitEthernet 0/0
 network 192.168.2.0 0.0.0.255
 network 10.0.12.0 0.0.0.3
--- reach
PC1 PC2 icmp yes

@@@ ipv6 | IPv6 | Read long addresses, let PCs number themselves, and add routes.
## Why

IPv4 has about 4.3 billion addresses, which ran out. IPv6 has 128 bits, enough for every device to have its own.

An address is eight groups of four hexadecimal digits: `2001:0DB8:0001:0000:0000:0000:0000:0010`. Two rules make it shorter:

1. Remove **leading zeros** in a group: `2001:DB8:1:0:0:0:0:10`.
2. Replace **one** run of zero groups with `::`, giving `2001:DB8:1::10`. Only once, or nobody can tell how long each run was.

| Type | Starts with | Use |
|---|---|---|
| Global unicast | 2 or 3 | Public addresses |
| Link-local | FE80 | Only on this link. Every interface has one automatically |
| Unique local | FC or FD | Private, like 192.168 |
| Multicast | FF | To a group. IPv6 has **no broadcast** |

LANs use /64: half for the network and half for the host.

## Configuration

```ios 2911
ipv6 unicast-routing
interface gigabitEthernet 0/0
 ipv6 address 2001:DB8:1::1/64
 ipv6 address FE80::1 link-local
 no shutdown
```

Without `ipv6 unicast-routing` the router has IPv6 addresses but does not route, and it does not help the PCs either.

## PCs that number themselves

With **SLAAC**, the router announces the prefix (Router Advertisement) and the PC invents the host half. No DHCP server is needed. On the PC, open IP Configuration and choose **Automatic** under IPv6. The PC uses the link-local address of the router as its gateway.

## Routes

```ios 2911
ipv6 route 2001:DB8:2::/64 2001:DB8:12::2
ipv6 route ::/0 2001:DB8:12::2
```

`::/0` is the default route. Check with:

```exec 2911
show ipv6 interface brief
show ipv6 route
show ipv6 neighbors
```

There is no ARP in IPv6. **Neighbor Discovery** does that job. OSPF for IPv6 is turned on directly on the interface:

```ios 2911
ipv6 router ospf 1
 router-id 1.1.1.1
interface gigabitEthernet 0/0
 ipv6 ospf 1 area 0
```

Most networks run IPv4 and IPv6 at the same time. This is called **dual stack**.

:::quiz
Shorten `2001:0DB8:0000:0000:00A0:0000:0000:0001` correctly.
:::answer
`2001:DB8::A0:0:0:1`. You may use `::` only once. When two runs have the same length, the usual choice is the first one.
:::

=== An IPv6 network | 2
Connect two IPv6 networks. The PCs choose their own addresses.
--- topo
node R1 2911 230 90
node R2 2911 570 90
node PC1 pc 230 250
node PC2 pc 570 250
link R1 G0/1 R2 G0/1
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
--- noaddr
--- steps
1. Turn on IPv6 routing on both routers.
2. On R1, G0/0 is `2001:DB8:1::1/64` and G0/1 is `2001:DB8:12::1/64`.
3. On R2, G0/0 is `2001:DB8:2::1/64` and G0/1 is `2001:DB8:12::2/64`.
4. Add a static route on each router to the other LAN.
5. On both PCs, set IPv6 to **Automatic**.
--- test
- `ipv6config` on PC1 shows an address that starts with 2001:DB8:1: and a gateway that starts with FE80.
- PC1 can ping 2001:DB8:2::1.
- PC1 can ping the address of PC2. Look it up on PC2 with `ipv6config`.
--- hint
If the PC gets only an FE80 address, `ipv6 unicast-routing` is missing on its router, or G0/0 is still off.
--- config R1
hostname R1
ipv6 unicast-routing
interface gigabitEthernet 0/0
 ipv6 address 2001:DB8:1::1/64
 no shutdown
interface gigabitEthernet 0/1
 ipv6 address 2001:DB8:12::1/64
 no shutdown
exit
ipv6 route 2001:DB8:2::/64 2001:DB8:12::2
--- config R2
hostname R2
ipv6 unicast-routing
interface gigabitEthernet 0/0
 ipv6 address 2001:DB8:2::1/64
 no shutdown
interface gigabitEthernet 0/1
 ipv6 address 2001:DB8:12::2/64
 no shutdown
exit
ipv6 route 2001:DB8:1::/64 2001:DB8:12::1

@@@ hsrp | A gateway that never sleeps | Two routers share one gateway address with HSRP.
## The weak point

A PC has one default gateway. If that router dies, the PC is cut off, even if a second router is right next to it.

**HSRP** (Hot Standby Router Protocol) lets two routers share a **virtual** address. The PCs use that address as their gateway. One router is **active** and answers. The other is on **standby** and takes over within seconds.

```ios 2911
interface gigabitEthernet 0/0
 ip address 192.168.1.2 255.255.255.0
 standby version 2
 standby 1 ip 192.168.1.1
 standby 1 priority 110
 standby 1 preempt
 no shutdown
```

- The group number (1) and the virtual address must match on both routers.
- The highest **priority** becomes active. The default is 100.
- `preempt` lets a router take its role back after it returns. Without it, the backup stays active.

```exec 2911
show standby brief
```

HSRP belongs to Cisco. **VRRP** is the open standard with the same idea.

:::quiz
The active router loses its link to the internet, but its LAN interface is still up. Does HSRP switch over?
:::answer
Not by itself, because the standby router still hears it on the LAN. You add **tracking**, such as `standby 1 track gigabitEthernet 0/1`, which lowers the priority when that link goes down.
:::

=== Two gateways | 3
Give a LAN two routers and pull the plug on one of them.
--- topo
node SRV server 400 40
node S2 2960 400 160
node R1 2911 200 270
node R2 2911 600 270
node S1 2960 400 380
node PC1 pc 400 500
link SRV Fa0 S2 Fa0/1
link R1 G0/1 S2 G0/1
link R2 G0/1 S2 G0/2
link R1 G0/0 S1 G0/1
link R2 G0/0 S1 G0/2
link PC1 Fa0 S1 Fa0/1
--- addr
PC1 192.168.1.10/24 192.168.1.1
SRV 172.16.0.10/24 172.16.0.1
--- steps
1. Configure the interfaces with the addresses in the table. The switches need nothing.
2. On both G0/0 interfaces, use HSRP version 2, group 1, with virtual address **192.168.1.1**.
3. On both G0/1 interfaces, use HSRP version 2, group 2, with virtual address **172.16.0.1**.
4. R1 gets priority 110 and preempt in both groups.
--- test
- `show standby brief` says Active on R1 and Standby on R2, in both groups.
- PC1 can ping 172.16.0.10.
- Start `ping -t 172.16.0.10` on PC1 and turn the power of R1 off. The ping recovers by itself. Save first with `copy running-config startup-config`, or R1 comes back empty.
--- hint
The gateway of PC1 is the virtual address .1, not the real address of either router.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.2 255.255.255.0
 standby version 2
 standby 1 ip 192.168.1.1
 standby 1 priority 110
 standby 1 preempt
 no shutdown
interface gigabitEthernet 0/1
 ip address 172.16.0.2 255.255.255.0
 standby version 2
 standby 2 ip 172.16.0.1
 standby 2 priority 110
 standby 2 preempt
 no shutdown
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.1.3 255.255.255.0
 standby version 2
 standby 1 ip 192.168.1.1
 no shutdown
interface gigabitEthernet 0/1
 ip address 172.16.0.3 255.255.255.0
 standby version 2
 standby 2 ip 172.16.0.1
 no shutdown
--- reach
PC1 SRV icmp yes
PC1 SRV icmp yes without R1

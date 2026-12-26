PART Security

@@@ acl | Standard access lists | Permit or refuse traffic by its source.
## A list of rules

An **access control list** (ACL) is a list that a router reads **from top to bottom**. The first rule that matches decides, and the rest is ignored. At the end is an invisible rule: **deny everything**.

So a list with only `deny` lines blocks all traffic. You nearly always need a `permit` too.

## Standard lists look only at the source

```ios 2911
access-list 10 remark Block one PC, allow the rest
access-list 10 deny host 192.168.1.50
access-list 10 permit any
interface gigabitEthernet 0/1
 ip access-group 10 out
```

- Numbers 1 to 99 are standard lists.
- `host 192.168.1.50` means exactly this address. `192.168.1.0 0.0.0.255` means the whole network, with a wildcard mask.
- A list does nothing until you connect it to an interface.

**in** and **out** are seen from the router. `in` filters what comes into the router through this interface, and `out` filters what leaves it. You can have one list per direction on each interface.

**Where to put it:** a standard list goes **close to the destination**. It cannot see where the traffic is going, so close to the source it would block too much.

## Named lists

Names are clearer, and you can edit single lines by their number:

```ios 2911
ip access-list standard NO_GUESTS
 deny 192.168.30.0 0.0.0.255
 permit any
```

## Protect the router itself

Allow remote login only from the IT network:

```ios 2911
access-list 20 permit 192.168.20.0 0.0.0.255
line vty 0 4
 access-class 20 in
```

```exec 2911
show access-lists
show ip interface gigabitEthernet 0/1
```

`show access-lists` counts the matches of each line, which tells you whether a rule is ever used.

:::quiz
Your list is `permit any`, then `deny host 192.168.1.50`. Is the PC blocked?
:::answer
No. `permit any` matches first, and the router stops reading. Put exact rules above general ones.
:::

=== Keep Sales out of Finance | 2
Sales may use the network, but must not reach the Finance server. HR may reach both.
--- topo
node R1 2911 400 80
node PC1 pc 160 230
node PC2 pc 400 230
node FIN server 640 230
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R1 G0/1
link FIN Fa0 R1 G0/2
--- addr
PC1 192.168.10.10/24 192.168.10.1
PC2 192.168.20.10/24 192.168.20.1
FIN 192.168.30.10/24 192.168.30.1
--- steps
1. Configure the interfaces. Check that everyone can ping everyone.
2. Write standard list **10** that denies the whole Sales network 192.168.10.0/24 and permits the rest.
3. Decide on the interface and the direction, and connect it.
--- test
- PC1 cannot ping FIN. The answer says that the destination host is unreachable.
- PC1 can still ping PC2.
- PC2 can ping FIN.
- `show access-lists` shows matches on both lines.
--- hint
Close to the destination means the interface that leads to FIN. From the router's view, the traffic **leaves** there.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.10.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 192.168.20.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/2
 ip address 192.168.30.1 255.255.255.0
 ip access-group 10 out
 no shutdown
exit
access-list 10 deny 192.168.10.0 0.0.0.255
access-list 10 permit any
--- reach
PC1 FIN icmp no
PC1 PC2 icmp yes
PC2 FIN icmp yes

@@@ extacl | Extended access lists | Filter by source, destination, protocol and port.
## Much more exact

An **extended** list can say: Sales may open the web page of this server, and nothing else. Each rule has this shape:

```text
permit|deny  protocol  source  destination  [eq port]
```

```ios 2911
ip access-list extended SALES_IN
 permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.10 eq 80
 permit tcp 192.168.10.0 0.0.0.255 host 192.168.30.10 eq 443
 deny ip 192.168.10.0 0.0.0.255 192.168.30.0 0.0.0.255
 permit ip any any
interface gigabitEthernet 0/0
 ip access-group SALES_IN in
```

- Use `tcp` or `udp` when you name a port, `icmp` for ping, and `ip` for everything.
- `eq 80` after the destination means the **destination** port.
- Numbered extended lists use 100 to 199. Names are easier.

**Where to put it:** an extended list goes **close to the source**. It is exact enough not to block too much, and unwanted traffic stops early.

## Answers need to come back

A list that filters incoming traffic from the internet also sees the **answers** to your own requests. For TCP, `established` lets answers through:

```text
ip access-list extended FROM_OUTSIDE
 permit tcp any any established
 deny ip any any
```

This is how it looks on a real router. The word `established` is not in the command list of Packet Tracer, so your version may refuse it.

A real **stateful firewall**, such as a Cisco ASA, remembers each connection and does this better.

## Write lists safely

1. Write down in plain words who may do what.
2. Put exact rules first and general ones last.
3. Test what must work **and** what must not work.
4. When you work remotely, think about whether the list will lock you out.

:::quiz
You permit TCP port 80 to the web server and nothing else. The page opens by address but not by name. Why?
:::answer
The list blocks DNS. The PC needs UDP port 53 to its DNS server to translate the name.
:::

=== Web yes, everything else no | 3
PC1 may only open the web page of the server. PC2 is the administrator and may do everything.
--- topo
node R1 2911 400 80
node S1 2960 210 160
node PC1 pc 100 290
node PC2 pc 310 290
node SRV server 620 230
link S1 G0/1 R1 G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link SRV Fa0 R1 G0/1
--- addr
PC1 192.168.10.10/24 192.168.10.1
PC2 192.168.10.20/24 192.168.10.1
SRV 192.168.30.10/24 192.168.30.1
--- steps
1. Configure the interfaces and test without a list. Turn on FTP on the server.
2. Create an extended list named **WEB_ONLY** with these rules, in a working order: the host 192.168.10.20 may do everything, the host 192.168.10.10 may reach TCP port 80 on the server, and all other traffic to the server is denied. Permit the rest.
3. Apply it as close to the source as possible.
--- test
- PC1 can open `http://192.168.30.10` in the browser.
- PC1 cannot ping the server or open `ftp 192.168.30.10`.
- PC1 can still ping its gateway 192.168.10.1.
- PC2 can do all of these.
--- hint
Four rules. The first is `permit ip host 192.168.10.20 any`. "All other traffic to the server" does not depend on the source, so use `any`.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.10.1 255.255.255.0
 ip access-group WEB_ONLY in
 no shutdown
interface gigabitEthernet 0/1
 ip address 192.168.30.1 255.255.255.0
 no shutdown
exit
ip access-list extended WEB_ONLY
 permit ip host 192.168.10.20 any
 permit tcp host 192.168.10.10 host 192.168.30.10 eq 80
 deny ip any host 192.168.30.10
 permit ip any any
--- reach
PC1 SRV tcp/80 yes
PC1 SRV icmp no
PC1 SRV tcp/21 no
PC1 R1 icmp yes
PC2 SRV icmp yes
PC2 SRV tcp/21 yes

@@@ tunnel | Tunnels and VPNs | Connect two offices across a network that is not yours.
## A private road over a public one

Two offices use private addresses, and the internet between them does not carry private addresses. A **tunnel** solves this. The router puts the whole private packet inside a new packet with public addresses. The other router unpacks it.

**GRE** is the simplest tunnel. The two routers behave as if they had a direct cable:

```ios 2911
interface tunnel 0
 ip address 172.16.0.1 255.255.255.252
 tunnel source gigabitEthernet 0/1
 tunnel destination 198.51.100.2
exit
ip route 192.168.2.0 255.255.255.0 172.16.0.2
```

- The tunnel has its **own** small network, here 172.16.0.0/30.
- Source and destination are the **public** addresses.
- The route to the far office points **into the tunnel**.

## GRE does not encrypt

Anyone on the way can read what is inside. A **VPN** adds protection, usually with **IPsec**:

| IPsec gives you | Meaning |
|---|---|
| Confidentiality | Nobody can read it |
| Integrity | Nobody can change it unnoticed |
| Authentication | You know who the other side is |

- **Site-to-site**: two routers connect two offices. The PCs notice nothing.
- **Remote access**: one person at home connects to the office.

On a 2911, IPsec needs the security licence. Packet Tracer has it: `license boot module c2900 technology-package securityk9`, accept, save, and reload. Ready-made examples are in **File**, **Open Samples**, Networking, VPN.

:::quiz
The tunnel interface is up on both sides and the routers can ping 172.16.0.x, but the PCs cannot reach each other. What is missing?
:::answer
Routes. Each router must know that the far LAN is behind the tunnel. Check both directions.
:::

=== Join two offices with GRE | 3
Connect two private LANs across a provider that knows nothing about them.
--- topo
node R1 2911 180 90
node ISP 2911 400 90
node R2 2911 620 90
node PC1 pc 180 250
node PC2 pc 620 250
link R1 G0/1 ISP G0/1
link ISP G0/2 R2 G0/1
link PC1 Fa0 R1 G0/0
link PC2 Fa0 R2 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
--- steps
1. Configure the physical interfaces. ISP gets **no** routes to 192.168.x.x.
2. On R1 and R2, add a default route to ISP. Check that R1 can ping 198.51.100.2.
3. Create Tunnel0 on both. Use 172.16.0.0/30 inside the tunnel.
4. On both, route the far LAN through the tunnel address of the other side.
--- test
- `show ip interface brief` shows Tunnel0 up / up.
- PC1 can ping PC2.
- `tracert` from PC1 to PC2 shows 172.16.0.2 and **no** ISP address.
- In Simulation mode, open a packet between the routers. You can see two IP headers, one inside the other.
--- hint
The tunnel destination of R1 is the public address of R2, and the other way round. The ping between public addresses must work before the tunnel can.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.2 255.255.255.252
 no shutdown
interface tunnel 0
 ip address 172.16.0.1 255.255.255.252
 tunnel source gigabitEthernet 0/1
 tunnel destination 198.51.100.2
exit
ip route 0.0.0.0 0.0.0.0 203.0.113.1
ip route 192.168.2.0 255.255.255.0 172.16.0.2
--- config ISP
hostname ISP
interface gigabitEthernet 0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
interface gigabitEthernet 0/2
 ip address 198.51.100.1 255.255.255.252
 no shutdown
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 198.51.100.2 255.255.255.252
 no shutdown
interface tunnel 0
 ip address 172.16.0.2 255.255.255.252
 tunnel source gigabitEthernet 0/1
 tunnel destination 203.0.113.2
exit
ip route 0.0.0.0 0.0.0.0 198.51.100.1
ip route 192.168.1.0 255.255.255.0 172.16.0.1
--- reach
PC1 PC2 icmp yes
PC2 PC1 icmp yes

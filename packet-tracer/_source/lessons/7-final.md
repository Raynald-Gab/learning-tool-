PART Putting it together

@@@ trouble | Troubleshooting | Find any fault with a method, not by guessing.
## Divide the problem

Do not change things at random. Test from near to far, and stop at the first test that fails:

1. `ipconfig` on the PC: does it have the right address, mask and gateway?
2. `ping` its own **gateway**: does the LAN work?
3. `ping` a **far interface** of the router: does the router work?
4. `ping` the **destination**: do the routes work in both directions?
5. Try the **name**: does DNS work?
6. Try the **service**: is it on, and does an access list block it?

## From the symptom to the cause

| Symptom | Look at |
|---|---|
| Red light | Cable type, `no shutdown`, power |
| Cannot ping the gateway | Address and mask of the PC, access VLAN, trunk, router interface |
| Gateway works, far network does not | `show ip route` on **every** router on the path |
| Works in one direction only | A missing return route, or an access list |
| Only one VLAN fails | Allowed list on the trunk, VLAN missing on a switch, dot1Q number |
| PC has 169.254.x.x | DHCP pool, excluded range, helper address, VLAN |
| Address works, name does not | DNS server on the PC, DNS record |
| Inside works, internet does not | Default route, `ip nat inside` and `outside`, the NAT access list |
| Two routers are not OSPF neighbours | Network statement, area, mask, passive interface |

## What ping tells you

- **Reply from ...**: it works.
- **Request timed out**: it left, but nothing came back. Often the return route or an access list.
- **Destination host unreachable**: a router answered that it has no route, or an access list refused it. The address in the message says **which** router.

## Good habits

- Change **one** thing, then test. If it did not help, change it back.
- Compare with something that works. If VLAN 20 works and VLAN 10 does not, look for the difference.
- Write down what you found. The same fault always returns.

Simulation mode is your best tool. Click the envelope at the point where it stops, and read the text in the OSI Model tab. It says in plain words why the device dropped it.

:::quiz
PC1 can ping its gateway and the far side of R1, but not the server behind R2. `show ip route` on R1 is correct. What is the next command, and where?
:::answer
`show ip route` on **R2**. The request probably arrives, but R2 may have no route back to the network of PC1.
:::

=== The broken network | 3
A colleague finished this network and went on holiday. PC1 must be able to ping PC2, and it cannot. There are **five** mistakes in the configuration.
--- topo
node R1 2911 230 80
node R2 2911 570 80
node S1 2960 230 200
node PC1 pc 230 320
node PC2 pc 570 230
link R1 G0/1 R2 G0/1
link S1 G0/1 R1 G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 R2 G0/0
--- addr
PC1 192.168.10.10/24 192.168.10.1
PC2 192.168.20.10/24 192.168.20.1
--- noaddr
--- steps
1. Build the network. PC1 is 192.168.10.10 with gateway 192.168.10.1, and PC2 is 192.168.20.10 with gateway 192.168.20.1. Both use mask 255.255.255.0. The PCs are correct.
2. On each device, type `enable` and `configure terminal`, then paste the broken configuration below.
3. Find the mistakes with **show commands and pings only**. Do not compare the text line by line. That would spoil it.
4. Fix one at a time and test after each. The plan was: PC1 in VLAN 10, a trunk to R1, router on a stick, and OSPF area 0 between the routers.

Broken S1:

```ios 2960
hostname S1
vlan 10
 name USERS
exit
interface fastEthernet 0/1
 switchport mode access
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport trunk allowed vlan 20
```

Broken R1:

```ios 2911
hostname R1
interface gigabitEthernet 0/0
 no shutdown
interface gigabitEthernet 0/0.10
 encapsulation dot1Q 100
 ip address 192.168.10.1 255.255.255.0
interface gigabitEthernet 0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
```

Broken R2:

```ios 2911
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.20.1 255.255.255.0
interface gigabitEthernet 0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 network 192.168.20.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 1
```
--- test
- PC1 can ping 192.168.10.1.
- `show ip ospf neighbor` on R1 shows R2 as FULL.
- PC1 can ping PC2.
--- hint
There are two on S1, one on R1 and two on R2. Good places to look: `show vlan brief`, `show interfaces trunk`, `show running-config` for the subinterface, `show ip interface brief` and `show ip protocols`.
--- answer
1. S1: Fa0/1 is not in VLAN 10. Add `switchport access vlan 10`.
2. S1: the trunk allows only VLAN 20. Type `switchport trunk allowed vlan 10`.
3. R1: the subinterface uses tag 100. Type `encapsulation dot1Q 10`, then enter the IP address again if it is gone.
4. R2: G0/0 has no `no shutdown`.
5. R2: the link is in area 1. Type `no network 10.0.0.0 0.0.0.3 area 1` and add it again with area 0.
--- config S1
hostname S1
vlan 10
 name USERS
exit
interface fastEthernet 0/1
 switchport mode access
 switchport access vlan 10
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport trunk allowed vlan 10
--- config R1
hostname R1
interface gigabitEthernet 0/0
 no shutdown
interface gigabitEthernet 0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface gigabitEthernet 0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
router ospf 1
 router-id 1.1.1.1
 network 192.168.10.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.20.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 network 192.168.20.0 0.0.0.255 area 0
 network 10.0.0.0 0.0.0.3 area 0
--- reach
PC1 PC2 icmp yes

@@@ capstone | Final project | Design and build the network of a small company.
## The assignment

This project uses almost everything in the course. Give yourself several sittings. Build **one part at a time** and test it before the next. Keep a copy of the file after each part.

A company has a main office with three departments, a small branch, and an internet connection. Read the requirements, plan on paper first, and only then open Packet Tracer.

## How to plan

1. Draw the topology and label every port.
2. Make the address table.
3. Write down the order: switches, VLANs, trunk, router, routing, DHCP, NAT, then security last. Security comes last because an access list hides other mistakes.

## How to judge your work

A network is finished when what should work does work, **and** what should be blocked is blocked. Write a test plan with both.

:::quiz
Why should you save a copy of the file after each part?
:::answer
If the next step breaks something, you can go back to a version that worked and compare. Professionals do the same with configuration backups.
:::

=== The company network | 3
Build the network for a company with a main office and a branch.
--- topo
node ISP 2911 640 70
node WEB server 750 180
node HQ 2911 400 70
node BR 2911 160 70
node S1 2960 400 190
node S2 2960 160 190
node PC1 pc 240 320
node PC2 pc 370 320
node PC3 pc 500 320
node SRV server 630 320
node PC4 pc 90 320
link HQ G0/1 ISP G0/1
link WEB Fa0 ISP G0/0
link HQ G0/2 BR G0/2
link S1 G0/1 HQ G0/0
link S2 G0/1 BR G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/11
link PC3 Fa0 S1 Fa0/21
link SRV Fa0 S1 Fa0/24
link PC4 Fa0 S2 Fa0/1
--- addr
WEB 198.51.100.10/24 198.51.100.1
PC1 dhcp
PC2 dhcp
PC3 dhcp
SRV 10.1.40.10/24 10.1.40.1 10.1.40.10
PC4 dhcp
--- steps
1. **VLANs on S1**: 10 SALES (Fa0/1 to 10), 20 HR (Fa0/11 to 20), 30 GUEST (Fa0/21), 40 SERVERS (Fa0/24). G0/1 is the trunk. PC ports use PortFast.
2. **HQ**: subinterfaces .10, .20, .30 and .40, using the first address of each network in the table.
3. **DHCP on HQ** for SALES, HR, GUEST and BRANCH. Exclude .1 to .10 in each. The DNS server is 10.1.40.10. The branch router BR relays requests.
4. **OSPF** process 1, area 0, between HQ and BR, for all 10.x networks. LANs are passive. HQ shares its default route.
5. **NAT** on HQ: all of 10.0.0.0/8 shares the address of G0/1.
6. **ISP** has no routes to 10.0.0.0.
7. **Security**: guests may use the internet, but must not reach any 10.x address. They still need DHCP. Call the list GUEST_IN.
8. **SSH** only on HQ, user `admin`, domain `company.test`, on vty 0 4.
9. On SRV, run DNS and a web page named `intranet.company.test`.
--- test
- All four PCs get the right address by DHCP.
- PC1, PC2 and PC4 can ping each other and open `http://intranet.company.test`.
- All PCs, guests included, can ping 198.51.100.10.
- PC3 cannot ping PC1, PC4 or SRV.
- `ssh -l admin 10.1.10.1` works from PC1, and Telnet does not.
- `show ip nat translations` on HQ shows 203.0.113.2.
--- hint
GUEST_IN, in this order: permit UDP to port 67, deny IP from any to 10.0.0.0 0.255.255.255, permit IP any any. Guests then cannot use the DNS server at 10.1.40.10 either. To allow that, permit UDP port 53 to it before the deny line.
--- config S1
hostname S1
vlan 10
 name SALES
vlan 20
 name HR
vlan 30
 name GUEST
vlan 40
 name SERVERS
exit
interface range fastEthernet 0/1-10
 switchport mode access
 switchport access vlan 10
 spanning-tree portfast
interface range fastEthernet 0/11-20
 switchport mode access
 switchport access vlan 20
 spanning-tree portfast
interface fastEthernet 0/21
 switchport mode access
 switchport access vlan 30
 spanning-tree portfast
interface fastEthernet 0/24
 switchport mode access
 switchport access vlan 40
 spanning-tree portfast
interface gigabitEthernet 0/1
 switchport mode trunk
--- config HQ
hostname HQ
ip domain-name company.test
username admin privilege 15 secret Str0ngPass
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
ip dhcp excluded-address 10.1.10.1 10.1.10.10
ip dhcp excluded-address 10.1.20.1 10.1.20.10
ip dhcp excluded-address 10.1.30.1 10.1.30.10
ip dhcp excluded-address 10.2.10.1 10.2.10.10
ip dhcp pool SALES
 network 10.1.10.0 255.255.255.0
 default-router 10.1.10.1
 dns-server 10.1.40.10
ip dhcp pool HR
 network 10.1.20.0 255.255.255.0
 default-router 10.1.20.1
 dns-server 10.1.40.10
ip dhcp pool GUEST
 network 10.1.30.0 255.255.255.0
 default-router 10.1.30.1
 dns-server 10.1.40.10
ip dhcp pool BRANCH
 network 10.2.10.0 255.255.255.0
 default-router 10.2.10.1
 dns-server 10.1.40.10
interface gigabitEthernet 0/0
 no shutdown
interface gigabitEthernet 0/0.10
 encapsulation dot1Q 10
 ip address 10.1.10.1 255.255.255.0
 ip nat inside
interface gigabitEthernet 0/0.20
 encapsulation dot1Q 20
 ip address 10.1.20.1 255.255.255.0
 ip nat inside
interface gigabitEthernet 0/0.30
 encapsulation dot1Q 30
 ip address 10.1.30.1 255.255.255.0
 ip access-group GUEST_IN in
 ip nat inside
interface gigabitEthernet 0/0.40
 encapsulation dot1Q 40
 ip address 10.1.40.1 255.255.255.0
 ip nat inside
interface gigabitEthernet 0/1
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.12.1 255.255.255.252
 ip nat inside
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 203.0.113.1
router ospf 1
 router-id 1.1.1.1
 passive-interface gigabitEthernet 0/0.10
 passive-interface gigabitEthernet 0/0.20
 passive-interface gigabitEthernet 0/0.30
 passive-interface gigabitEthernet 0/0.40
 network 10.1.10.0 0.0.0.255 area 0
 network 10.1.20.0 0.0.0.255 area 0
 network 10.1.30.0 0.0.0.255 area 0
 network 10.1.40.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 default-information originate
exit
access-list 1 permit 10.0.0.0 0.255.255.255
ip nat inside source list 1 interface gigabitEthernet 0/1 overload
ip access-list extended GUEST_IN
 permit udp any any eq 67
 permit udp any host 10.1.40.10 eq 53
 deny ip any 10.0.0.0 0.255.255.255
 permit ip any any
exit
line vty 0 4
 login local
 transport input ssh
--- config BR
hostname BR
interface gigabitEthernet 0/0
 ip address 10.2.10.1 255.255.255.0
 ip helper-address 10.0.12.1
 no shutdown
interface gigabitEthernet 0/2
 ip address 10.0.12.2 255.255.255.252
 no shutdown
router ospf 1
 router-id 2.2.2.2
 passive-interface gigabitEthernet 0/0
 network 10.2.10.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
--- config ISP
hostname ISP
interface gigabitEthernet 0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.1 255.255.255.252
 no shutdown
--- reach
PC1 PC2 icmp yes
PC1 PC4 icmp yes
PC4 SRV tcp/80 yes
PC1 WEB icmp yes
PC3 WEB icmp yes
PC4 WEB icmp yes
PC3 PC1 icmp no
PC3 SRV tcp/80 no
PC3 SRV udp/53 yes
PC1 HQ tcp/22 yes
PC1 HQ tcp/23 no

@@@ next | What comes next | Where this course stops and where to continue.
## What you can do now

You can plan addresses, build switched and routed networks, run the basic services, protect them and find faults. That covers most of the practical part of a first networking course and a large part of the **CCNA** exam topics.

## What this course does not cover

| Topic | Why it matters |
|---|---|
| OSPF with several areas, BGP | Large networks, and the internet itself |
| Wireless LAN controllers in depth | Company Wi-Fi. Packet Tracer has them, so try the samples |
| ASA firewalls | A separate configuration style |
| IPsec step by step | Encrypted site-to-site links |
| Automation: Python, REST, Ansible | How large networks are managed today, and part of the CCNA topics |
| Cloud networks | Virtual networks at cloud providers |
| Voice over IP | Phones. Packet Tracer can do this too |

Packet Tracer itself is limited. For complete IOS behaviour, people use **Cisco Modeling Labs**, **GNS3** or **EVE-NG**, which run real system images and need a stronger computer.

## How to keep improving

1. **Repeat the labs from an empty file, without the steps.** This is where the skill comes from.
2. **Break your own network** and let a friend fix it. Then swap.
3. Do subnetting for five minutes a day until you do not need paper.
4. Open the samples in Packet Tracer (**File**, **Open Samples**) and work out how they were built.

If you plan to take the CCNA, read the current exam topics on Cisco's website first, because they change.

## Command summary

| Task | Command |
|---|---|
| Save | `copy running-config startup-config` |
| Interfaces | `show ip interface brief` |
| Routes | `show ip route` |
| VLANs and trunks | `show vlan brief`, `show interfaces trunk` |
| Neighbours | `show cdp neighbors detail` |
| Spanning tree | `show spanning-tree` |
| EtherChannel | `show etherchannel summary` |
| OSPF | `show ip ospf neighbor` |
| DHCP | `show ip dhcp binding` |
| NAT | `show ip nat translations` |
| Access lists | `show access-lists` |

:::quiz
You can finish every lab by following the steps. Are you ready?
:::answer
Not yet. You are ready when you can read only the goal, build it from an empty file, and explain **why** each command is there.
:::

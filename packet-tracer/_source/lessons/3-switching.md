PART Switching

@@@ vlan | VLANs | Split one switch into separate networks.
## The idea

By default every port of a switch is in the same network, VLAN 1. A **VLAN** (virtual LAN) splits the switch into groups that cannot reach each other, as if you had bought several switches.

- **Security**: guests cannot reach the staff PCs.
- **Less noise**: a broadcast stays inside its VLAN.
- **Flexibility**: people in one department can sit anywhere in the building.

The usual rule is **one VLAN = one IP network**.

## Create VLANs and assign ports

```ios 2960
vlan 10
 name SALES
vlan 20
 name HR
exit
interface range fastEthernet 0/1-10
 switchport mode access
 switchport access vlan 10
interface range fastEthernet 0/11-20
 switchport mode access
 switchport access vlan 20
```

An **access port** belongs to one VLAN and is used for PCs, printers and servers. `interface range` configures many ports at once.

```exec 2960
show vlan brief
```
```out
VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/21, Fa0/22, Fa0/23, Fa0/24
                                                Gig0/1, Gig0/2
10   SALES                            active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
```

VLANs are stored in a file called `vlan.dat`, not in the running-config. To start a switch from zero, delete that file as well as the startup-config:

```exec 2960
delete vlan.dat
erase startup-config
reload
```

## Unused ports

Turn off ports nobody uses and move them to a VLAN that goes nowhere. Then a stranger who plugs in a laptop gets nothing.

:::quiz
You type `no vlan 10`. What happens to the PCs that were in VLAN 10?
:::answer
Their ports stop working, because they still point to a VLAN that no longer exists. They do not fall back to VLAN 1. The ports also disappear from `show vlan brief`.
:::

=== Separate Sales and HR | 1
Put four PCs on one switch into two VLANs and prove that they are separated.
--- topo
node S1 2960 400 80
node PC1 pc 130 240
node PC2 pc 310 240
node PC3 pc 490 240
node PC4 pc 670 240
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link PC3 Fa0 S1 Fa0/11
link PC4 Fa0 S1 Fa0/12
--- addr
PC1 192.168.10.11/24 192.168.10.1
PC2 192.168.10.12/24 192.168.10.1
PC3 192.168.20.11/24 192.168.20.1
PC4 192.168.20.12/24 192.168.20.1
--- steps
1. Before you configure anything, ping from PC1 to PC2, to be sure the cables work.
2. Name the switch **S1**. Create VLAN 10 named SALES and VLAN 20 named HR.
3. Make Fa0/1 to Fa0/10 access ports in VLAN 10, and Fa0/11 to Fa0/20 access ports in VLAN 20.
4. Turn off Fa0/21 to Fa0/24, which nobody uses.
--- test
- `show vlan brief` shows the ports in the right VLANs.
- PC1 can ping PC2, and PC3 can ping PC4.
- Change PC3 to 192.168.10.13 for a moment. PC1 **still** cannot ping it, which proves that the VLAN separates them, not only the address. Change it back.
--- hint
Type `interface range fa0/1-10`. The prompt becomes `config-if-range`, and the commands apply to all ten ports.
--- config S1
hostname S1
vlan 10
 name SALES
vlan 20
 name HR
exit
interface range fastEthernet 0/1-10
 switchport mode access
 switchport access vlan 10
interface range fastEthernet 0/11-20
 switchport mode access
 switchport access vlan 20
interface range fastEthernet 0/21-24
 shutdown
--- reach
PC1 PC2 icmp yes
PC3 PC4 icmp yes
PC1 PC3 icmp no

@@@ trunk | Trunks | Carry many VLANs over one cable between switches.
## One cable, many VLANs

If VLAN 10 exists on two switches, they need a link that carries it. A **trunk** carries many VLANs over one cable. It adds a small **tag** with the VLAN number to each frame. The standard for this is **802.1Q**.

```ios 2960
vlan 99
 name NATIVE
exit
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99
```

- **Native VLAN**: frames of this VLAN travel **without** a tag. Both ends must agree. The default is VLAN 1, and changing it to an unused VLAN is safer.
- **Allowed list**: only these VLANs may cross.

> `switchport trunk allowed vlan 30` **replaces** the list. To add one, type `switchport trunk allowed vlan add 30`. Forgetting `add` has taken down many real networks.

```exec 2960
show interfaces trunk
```

Every switch needs the VLANs created on it. A switch drops frames of a VLAN it does not know.

## Automatic trunks

Cisco ports can negotiate a trunk by themselves with DTP. Set the mode yourself and turn the negotiation off, so nobody can trick a port into becoming a trunk:

```ios 2960
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport nonegotiate
```

## VTP

VTP copies the VLAN list from one switch to the others. It is convenient and risky, because the wrong switch can wipe the VLANs of the whole network. Many companies switch it to transparent mode, where each switch keeps its own list:

```ios 2960
vtp mode transparent
```

:::quiz
PCs in VLAN 10 on two switches cannot reach each other, but VLAN 20 works over the same trunk. Name two likely causes.
:::answer
VLAN 10 is missing from the allowed list on one side, or VLAN 10 was never created on one of the switches. The cable and the trunk itself are fine, because VLAN 20 works.
:::

=== Two floors, two VLANs | 2
Sales and HR sit on two floors. Connect their switches with a trunk.
--- topo
node S1 2960 250 90
node S2 2960 550 90
node PC1 pc 130 240
node PC2 pc 330 240
node PC3 pc 470 240
node PC4 pc 670 240
link S1 G0/1 S2 G0/1
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/11
link PC3 Fa0 S2 Fa0/1
link PC4 Fa0 S2 Fa0/11
--- addr
PC1 192.168.10.11/24 192.168.10.1
PC2 192.168.20.11/24 192.168.20.1
PC3 192.168.10.12/24 192.168.10.1
PC4 192.168.20.12/24 192.168.20.1
--- steps
1. On both switches, create VLAN 10 SALES, VLAN 20 HR and VLAN 99 NATIVE.
2. On both, put Fa0/1 in VLAN 10 and Fa0/11 in VLAN 20 as access ports.
3. Make G0/1 a trunk on both sides, with native VLAN 99, allowing only VLANs 10, 20 and 99. Turn negotiation off.
--- test
- `show interfaces trunk` shows G0/1, native VLAN 99 and the allowed list on both switches.
- PC1 can ping PC3, and PC2 can ping PC4.
- PC1 cannot ping PC2.
--- hint
A message about a native VLAN mismatch is normal for a moment, while only one side is configured. If it keeps coming back, compare the native VLAN on both sides.
--- config S1
hostname S1
vlan 10
 name SALES
vlan 20
 name HR
vlan 99
 name NATIVE
exit
interface fastEthernet 0/1
 switchport mode access
 switchport access vlan 10
interface fastEthernet 0/11
 switchport mode access
 switchport access vlan 20
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99
 switchport nonegotiate
--- config S2
hostname S2
vlan 10
 name SALES
vlan 20
 name HR
vlan 99
 name NATIVE
exit
interface fastEthernet 0/1
 switchport mode access
 switchport access vlan 10
interface fastEthernet 0/11
 switchport mode access
 switchport access vlan 20
interface gigabitEthernet 0/1
 switchport mode trunk
 switchport trunk native vlan 99
 switchport trunk allowed vlan 10,20,99
 switchport nonegotiate
--- reach
PC1 PC3 icmp yes
PC2 PC4 icmp yes
PC1 PC2 icmp no

@@@ stick | Routing between VLANs | Router on a stick: one cable, one router, many VLANs.
## VLANs need a router

Each VLAN is its own network, so traffic between them must go through a router. Using one router port per VLAN would run out quickly. In place of that, connect **one** port to a trunk and divide it into **subinterfaces**:

```ios 2911
interface gigabitEthernet 0/0
 no shutdown
interface gigabitEthernet 0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface gigabitEthernet 0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
```

- `encapsulation dot1Q 10` connects the subinterface to VLAN 10. You must type it **before** the IP address.
- The number after the dot can be anything. Using the VLAN number keeps you sane.
- The physical port gets **no** address, but it needs `no shutdown`.
- For a native VLAN, add the word `native`: `encapsulation dot1Q 99 native`.

The switch port toward the router must be a trunk.

## Follow one packet

PC1 (VLAN 10) pings PC2 (VLAN 20):

1. PC1 sees a different network and sends to its gateway, 192.168.10.1.
2. The switch sends the frame up the trunk with tag 10.
3. The router receives it on G0/0.10, looks at the routing table, and sends it out of G0/0.20 with tag 20.
4. The switch delivers it to the port of PC2.

The packet travels the same cable twice, up and down. That is the "stick", and it is also the weakness: the cable can become a bottleneck.

:::quiz
Everything is configured, but PCs cannot even ping their own gateway. `show ip interface brief` shows G0/0.10 as administratively down. Where is the mistake?
:::answer
On the physical interface G0/0. The subinterfaces follow its state, so type `no shutdown` there.
:::

=== Router on a stick | 2
Let Sales and HR talk to each other through one router port.
--- topo
node R1 2911 400 60
node S1 2960 400 180
node PC1 pc 230 310
node PC2 pc 570 310
link S1 G0/1 R1 G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/11
--- addr
PC1 192.168.10.10/24 192.168.10.1
PC2 192.168.20.10/24 192.168.20.1
--- steps
1. On S1, create VLANs 10 and 20, set the two access ports, and make G0/1 a trunk.
2. On R1, turn on G0/0 and create the two subinterfaces.
3. Set the gateways on the PCs.
--- test
- `show ip interface brief` on R1 shows G0/0.10 and G0/0.20 up / up.
- PC1 can ping PC2.
- `tracert 192.168.20.10` from PC1 shows 192.168.10.1 first.
--- hint
Work outward. Can PC1 ping 192.168.10.1? If not, look at the access VLAN, the trunk, and the dot1Q number, in that order.
--- config S1
hostname S1
vlan 10
 name SALES
vlan 20
 name HR
exit
interface fastEthernet 0/1
 switchport mode access
 switchport access vlan 10
interface fastEthernet 0/11
 switchport mode access
 switchport access vlan 20
interface gigabitEthernet 0/1
 switchport mode trunk
--- config R1
hostname R1
interface gigabitEthernet 0/0
 no shutdown
interface gigabitEthernet 0/0.10
 encapsulation dot1Q 10
 ip address 192.168.10.1 255.255.255.0
interface gigabitEthernet 0/0.20
 encapsulation dot1Q 20
 ip address 192.168.20.1 255.255.255.0
--- reach
PC1 PC2 icmp yes
PC2 PC1 icmp yes

@@@ l3switch | Layer 3 switches | Faster VLAN routing, inside the switch itself.
## A switch that routes

A **multilayer switch**, such as the 3560, routes between VLANs inside its own hardware. There is no stick and no bottleneck. Bigger offices do it this way.

Each VLAN gets a **switched virtual interface** (SVI), which is the gateway of that VLAN:

```ios 3560
ip routing
vlan 10
 name SALES
exit
interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
```

`ip routing` is off by default. Without it the switch has addresses but does not route.

An SVI is only up when its VLAN exists **and** at least one port in that VLAN is up.

## Trunks on a 3560

A 3560 supports an older tagging method too, so you must choose the standard one first:

```ios 3560
interface gigabitEthernet 0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
```

A 2960 knows only 802.1Q and does not have this command.

## Routed ports

A port can also stop being a switch port and behave like a router port. You use this toward a router:

```ios 3560
interface gigabitEthernet 0/2
 no switchport
 ip address 10.0.0.1 255.255.255.252
 no shutdown
```

:::quiz
On a 3560, `switchport mode trunk` is rejected with a message about trunk encapsulation. What do you do?
:::answer
Type `switchport trunk encapsulation dot1q` first. The port was set to negotiate the tagging method, and a fixed trunk needs a fixed method.
:::

=== A small office core | 2
Use a 3560 as the centre: it routes between two VLANs and connects to a router.
--- topo
node R1 2911 640 90
node MLS1 3560 400 90
node S1 2960 200 180
node PC1 pc 90 310
node PC2 pc 310 310
node SRV server 640 260
link MLS1 G0/2 R1 G0/0
link S1 G0/1 MLS1 G0/1
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/11
link SRV Fa0 R1 G0/1
--- addr
PC1 192.168.10.10/24 192.168.10.1
PC2 192.168.20.10/24 192.168.20.1
SRV 172.16.0.10/24 172.16.0.1
--- steps
1. On S1, create VLANs 10 and 20, set the access ports and make G0/1 a trunk.
2. On MLS1, create the same VLANs, make G0/1 a trunk, and create both SVIs.
3. Turn on IP routing. Make G0/2 a routed port toward R1.
4. On R1, configure both interfaces.
5. MLS1 sends everything it does not know to R1: `ip route 0.0.0.0 0.0.0.0 10.0.0.2`. R1 needs a way back: `ip route 192.168.0.0 255.255.0.0 10.0.0.1`. The next part of the course explains these two commands.
--- test
- PC1 can ping PC2.
- PC1 can ping the server at 172.16.0.10.
- `show ip route` on MLS1 lists both VLANs as connected.
--- hint
If only the server fails, check the way back on R1. SRV connects directly to a router, so use a cross-over cable.
--- config S1
hostname S1
vlan 10
 name SALES
vlan 20
 name HR
exit
interface fastEthernet 0/1
 switchport mode access
 switchport access vlan 10
interface fastEthernet 0/11
 switchport mode access
 switchport access vlan 20
interface gigabitEthernet 0/1
 switchport mode trunk
--- config MLS1
hostname MLS1
ip routing
vlan 10
 name SALES
vlan 20
 name HR
exit
interface gigabitEthernet 0/1
 switchport trunk encapsulation dot1q
 switchport mode trunk
interface vlan 10
 ip address 192.168.10.1 255.255.255.0
 no shutdown
interface vlan 20
 ip address 192.168.20.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/2
 no switchport
 ip address 10.0.0.1 255.255.255.252
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 10.0.0.2
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 10.0.0.2 255.255.255.252
 no shutdown
interface gigabitEthernet 0/1
 ip address 172.16.0.1 255.255.255.0
 no shutdown
exit
ip route 192.168.0.0 255.255.0.0 10.0.0.1
--- reach
PC1 PC2 icmp yes
PC1 SRV icmp yes
SRV PC2 icmp yes

@@@ stp | Spanning tree | Extra links without loops.
## The problem with loops

You connect three switches in a triangle so that one broken cable does not matter. But a broadcast now goes round and round forever, because an Ethernet frame has no counter that makes it expire. The network stops within seconds. This is a **broadcast storm**.

**Spanning Tree Protocol** (STP) keeps the extra cable but blocks one port. If a link fails, the blocked port opens.

## How it chooses

1. **Root bridge**: the switch with the lowest **bridge ID**, which is its priority (default 32768) plus the VLAN number, then its MAC address.
2. **Root port**: on every other switch, the port with the cheapest path to the root.
3. **Designated port**: on every link, the one port that forwards toward the root.
4. **Everything else is blocked.**

| Speed | Cost |
|---|---|
| 10 Mbps | 100 |
| 100 Mbps | 19 |
| 1 Gbps | 4 |
| 10 Gbps | 2 |

If all priorities are equal, the lowest MAC address wins. That is often the **oldest** switch, which is the worst choice. So choose the root yourself:

```ios 2960
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root primary
```

`root secondary` marks the replacement. You can also set the number with `spanning-tree vlan 1 priority 4096`. It must be a multiple of 4096.

Classic STP needs about 30 seconds to open a new port. **Rapid** STP usually needs only a second or two. Cisco runs one tree for each VLAN, which is what the PVST in the name means.

```exec 2960
show spanning-tree
show spanning-tree vlan 1
```

## PortFast and BPDU guard

A PC cannot create a loop, so its port does not need to wait:

```ios 2960
interface fastEthernet 0/1
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
```

**BPDU guard** shuts the port down if someone connects a switch to it. Never use PortFast between switches.

:::quiz
Three identical switches are in a triangle with default settings. How do you know which one is the root?
:::answer
The one with the lowest MAC address, because the priorities are the same. `show spanning-tree` says "This bridge is the root" on that switch.
:::

=== A triangle of switches | 2
Build a loop on purpose, choose the root, and watch the network heal itself.
--- topo
node S1 2960 400 70
node S2 2960 220 200
node S3 2960 580 200
node PC1 pc 100 310
node PC2 pc 700 310
link S1 G0/1 S2 G0/1
link S1 G0/2 S3 G0/1
link S2 G0/2 S3 G0/2
link PC1 Fa0 S2 Fa0/1
link PC2 Fa0 S3 Fa0/1
--- addr
PC1 192.168.1.11/24 -
PC2 192.168.1.12/24 -
--- steps
1. Build the triangle. Wait, then find the port with the amber light. Which switch is the root now?
2. Name the switches. Use rapid-pvst on all three.
3. Make **S1** the primary root for VLAN 1 and **S2** the secondary.
4. On Fa0/1 of S2 and S3, make an access port with PortFast and BPDU guard.
5. Start a long ping on PC1 with `ping -t 192.168.1.12`. Then delete the cable between S1 and S3.
--- test
- `show spanning-tree` on S1 says that this bridge is the root.
- The blocked port is now on S2 or S3, on the link between them.
- After you delete the cable, the ping continues, with at most a few lost replies. Stop it with Ctrl+C and put the cable back.
--- hint
`show spanning-tree` shows the role of each port: Root, Desg (forwarding) or Altn (blocked).
--- config S1
hostname S1
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root primary
--- config S2
hostname S2
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root secondary
interface fastEthernet 0/1
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
--- config S3
hostname S3
spanning-tree mode rapid-pvst
interface fastEthernet 0/1
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
--- reach
PC1 PC2 icmp yes

@@@ etherchannel | EtherChannel | Join several cables into one fast link.
## Use all your cables

Two cables between two switches do not double the speed, because spanning tree blocks one. **EtherChannel** joins them into a single logical link, called a **port-channel**. Spanning tree sees one link, so nothing is blocked. If one cable fails, the other carries on.

| Protocol | Modes | Forms a channel when |
|---|---|---|
| LACP (open standard) | active, passive | At least one side is active |
| PAgP (Cisco) | desirable, auto | At least one side is desirable |
| None | on | Both sides are on |

Use LACP with `active` on both sides.

```ios 2960
interface range fastEthernet 0/23-24
 channel-group 1 mode active
interface port-channel 1
 switchport mode trunk
```

After that, change settings only on the **port-channel**. They are copied to the member ports.

All member ports must match: same speed, same duplex, same mode, same VLANs. Otherwise the channel does not form.

```exec 2960
show etherchannel summary
```
```out
Group  Port-channel  Protocol    Ports
------+-------------+-----------+----------------------------------------------
1      Po1(SU)           LACP   Fa0/23(P) Fa0/24(P)
```

**S** means layer 2, **U** means in use, and **P** means the port is part of the channel. Po1(**SD**) means it is down.

Traffic is divided by addresses, not packet by packet. One conversation always stays on one cable, so a single download does not get faster, but many together do.

:::quiz
One side is set to `passive` and so is the other. What happens?
:::answer
Nothing. Both wait for the other to start, so no channel forms. At least one side must be `active`.
:::

=== Two cables, one link | 2
Join two cables between two switches with LACP and test what happens when one fails.
--- topo
node S1 2960 260 100
node S2 2960 540 100
node PC1 pc 120 240
node PC2 pc 680 240
link S1 Fa0/23 S2 Fa0/23
link S1 Fa0/24 S2 Fa0/24
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S2 Fa0/1
--- addr
PC1 192.168.1.11/24 -
PC2 192.168.1.12/24 -
--- steps
1. Connect both cables first, and see that one end turns amber.
2. Name the switches. On both, put Fa0/23 and Fa0/24 in channel group 1 with mode **active**.
3. Make **port-channel 1** a trunk on both sides.
--- test
- `show etherchannel summary` shows Po1(SU) and two ports with (P).
- All lights between the switches are green.
- PC1 can still ping PC2 after you delete one of the two cables.
--- hint
If you see Po1(SD), compare the ports on both sides. If one side was already a trunk and the other an access port, set both to the same mode and try again.
--- config S1
hostname S1
interface range fastEthernet 0/23-24
 channel-group 1 mode active
interface port-channel 1
 switchport mode trunk
--- config S2
hostname S2
interface range fastEthernet 0/23-24
 channel-group 1 mode active
interface port-channel 1
 switchport mode trunk
--- reach
PC1 PC2 icmp yes

@@@ portsec | Switch security | Decide who may plug in, and stop fake DHCP servers.
## Port security

A free network socket is an open door. **Port security** limits which MAC addresses, and how many, may use a port.

```ios 2960
interface fastEthernet 0/1
 switchport mode access
 switchport port-security
 switchport port-security maximum 2
 switchport port-security mac-address sticky
 switchport port-security violation restrict
```

- The line with only `switchport port-security` is the one that **turns it on**. The others do nothing without it.
- `sticky` learns the addresses that appear and writes them into the running-config. Save, or they are lost after a restart.

| Violation mode | Blocks the stranger | Counts and reports it | Shuts the port down |
|---|---|---|---|
| protect | Yes | No | No |
| restrict | Yes | Yes | No |
| shutdown (default) | Yes | Yes | Yes |

A port that was shut down this way is in state **err-disabled**. Bring it back with `shutdown` and then `no shutdown`.

```exec 2960
show port-security
show port-security interface fastEthernet 0/1
```

## DHCP snooping

An attacker can run a fake DHCP server that gives PCs the attacker's address as their gateway. **DHCP snooping** accepts server answers only from ports you trust:

```ios 2960
ip dhcp snooping
ip dhcp snooping vlan 1
no ip dhcp snooping information option
interface gigabitEthernet 0/1
 ip dhcp snooping trust
```

Trust the port that leads to the real DHCP server. All other ports are untrusted.

:::quiz
Port security with sticky addresses works. Then the office moves and everyone sits at a different desk. What happens in the morning?
:::answer
The ports see unknown MAC addresses and block them, or shut down in the default mode. Someone has to remove the old sticky addresses first. Security always has a maintenance cost.
:::

=== Lock the ports | 2
Allow only one known PC on a port and catch an intruder.
--- topo
node S1 2960 400 80
node PC1 pc 200 220
node PC2 pc 400 220
node Intruder laptop 600 220
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
--- addr
PC1 192.168.1.11/24 -
PC2 192.168.1.12/24 -
Intruder 192.168.1.66/24 -
--- steps
1. Name the switch **S1**. Do not connect the laptop yet.
2. On Fa0/1 and Fa0/2: access mode, port security on, sticky addresses, violation **restrict**.
3. On Fa0/1 only, set the violation mode back to the default, which is **shutdown**.
4. Turn off Fa0/3 to Fa0/24.
5. Ping between PC1 and PC2, so the switch learns both addresses.
6. Remove the cable of PC1 and connect the Intruder to Fa0/1. Ping 192.168.1.12 from it.
--- test
- Before the swap, `show port-security` shows one address on each port.
- After the ping from the laptop, Fa0/1 goes down (err-disabled).
- Connect PC1 again. It works only after `shutdown` and `no shutdown` on Fa0/1.
--- hint
One address per port is the default maximum, so you do not need to set it.
--- config S1
hostname S1
interface fastEthernet 0/1
 switchport mode access
 switchport port-security
 switchport port-security mac-address sticky
interface fastEthernet 0/2
 switchport mode access
 switchport port-security
 switchport port-security mac-address sticky
 switchport port-security violation restrict
interface range fastEthernet 0/3-24
 shutdown
--- reach
PC1 PC2 icmp yes

PART Network services

@@@ dhcp | DHCP | Hand out addresses automatically.
## Four messages

Nobody wants to type addresses on 200 PCs. A **DHCP** server gives each one an address, mask, gateway and DNS server. Remember the order as **DORA**:

1. **Discover**: the PC shouts, is there a DHCP server?
2. **Offer**: the server offers an address.
3. **Request**: the PC says, I will take that one.
4. **Acknowledge**: the server confirms it for a limited time, the **lease**.

## A router as DHCP server

```ios 2911
ip dhcp excluded-address 192.168.1.1 192.168.1.20
ip dhcp pool SALES
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 192.168.1.5
```

Exclude addresses **first**. Keep them for things that must never change: routers, switches, servers and printers.

```exec 2911
show ip dhcp binding
show ip dhcp pool
```

On a PC, open **IP Configuration** and choose **DHCP**. In the Command Prompt, `ipconfig /release` gives the address back and `ipconfig /renew` asks for a new one.

## When the server is in another network

A Discover message is a broadcast, and routers do not forward broadcasts. A **relay** solves this. On the interface where the PCs are, name the server:

```ios 2911
interface gigabitEthernet 0/1
 ip helper-address 192.168.1.5
```

The router then passes the request on as a normal packet. One server can serve the whole company.

:::quiz
A PC shows the address 169.254.33.8. What happened?
:::answer
It asked for an address and nobody answered, so it made one up (APIPA). Check the cable, the VLAN, whether the pool matches the network of the interface, and the helper address.
:::

=== One DHCP server, two networks | 2
R1 gives addresses to its own LAN and, with the help of R2, to a far LAN.
--- topo
node R1 2911 230 80
node R2 2911 570 80
node S1 2960 230 200
node S2 2960 570 200
node PC1 pc 130 320
node PC2 pc 330 320
node PC3 pc 570 320
link R1 G0/1 R2 G0/1
link S1 G0/1 R1 G0/0
link S2 G0/1 R2 G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link PC3 Fa0 S2 Fa0/1
--- addr
PC1 dhcp
PC2 dhcp
PC3 dhcp
--- steps
1. Configure the interfaces, and a static route on each router to the other LAN.
2. On R1, exclude .1 to .10 in **both** LANs.
3. On R1, create the pool LAN1 for 192.168.1.0/24 and the pool LAN2 for 192.168.2.0/24. Each needs its own gateway. The DNS server is 8.8.8.8 in both.
4. On R2, forward DHCP requests from its LAN to R1 at 10.0.12.1.
5. Set the PCs to DHCP.
--- test
- PC1 and PC2 get addresses from 192.168.1.11 upward, and PC3 from 192.168.2.11 upward.
- `show ip dhcp binding` on R1 lists three PCs.
- PC1 can ping PC3.
--- hint
The helper address goes on the interface of R2 where the request **arrives**, which is G0/0. If PC3 fails and the others work, check the route on R1 back to 192.168.2.0.
--- config R1
hostname R1
ip dhcp excluded-address 192.168.1.1 192.168.1.10
ip dhcp excluded-address 192.168.2.1 192.168.2.10
ip dhcp pool LAN1
 network 192.168.1.0 255.255.255.0
 default-router 192.168.1.1
 dns-server 8.8.8.8
ip dhcp pool LAN2
 network 192.168.2.0 255.255.255.0
 default-router 192.168.2.1
 dns-server 8.8.8.8
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.1 255.255.255.252
 no shutdown
exit
ip route 192.168.2.0 255.255.255.0 10.0.12.2
--- config R2
hostname R2
interface gigabitEthernet 0/0
 ip address 192.168.2.1 255.255.255.0
 ip helper-address 10.0.12.1
 no shutdown
interface gigabitEthernet 0/1
 ip address 10.0.12.2 255.255.255.252
 no shutdown
exit
ip route 192.168.1.0 255.255.255.0 10.0.12.1
--- reach
PC1 PC3 icmp yes
PC3 PC2 icmp yes

@@@ servers | DNS, web, email and files | Run the services people actually use.
## The Services tab

A **Server** in Packet Tracer can run many services at once. Open it and choose **Services**. Each one has an On and Off switch. Give the server a **static** address first, because clients need to find it at the same place every day.

## DNS

People remember names, and computers need numbers. **DNS** translates. Useful record types:

| Record | Means | Example |
|---|---|---|
| A | Name to IPv4 address | www.shop.test is 192.168.1.5 |
| AAAA | Name to IPv6 address | www.shop.test is 2001:DB8:1::5 |
| CNAME | A second name | shop.test is another name for www.shop.test |

In Services, DNS: turn it **On**, type a name and an address, and click **Add**. Then set the DNS server on every PC, or let DHCP do it. Test with `nslookup www.shop.test`.

## Web

HTTP is on by default. Click **(edit)** next to `index.html` to write your own page. On a PC, open **Web Browser** and type the name.

What happens when you press Go:

1. DNS (UDP 53): which address does this name have?
2. TCP connection to port 80: SYN, SYN-ACK, ACK.
3. HTTP request and answer.

Simulation mode shows every one of these steps.

## Email and FTP

- **Email** needs two protocols. **SMTP** sends, and **POP3** picks up. On the server, set the domain name and add users. On the PC, open **Email** and enter the account.
- **FTP** moves files. On the server, add a user and choose the permissions. On the PC, type `ftp` and the address, then use `dir`, `get` and `put`.

:::quiz
`ping 192.168.1.5` works, `http://192.168.1.5` works, but `http://www.shop.test` does not. Where is the problem?
:::answer
DNS. Either the PC has no DNS server set, the DNS service is off, or the record is missing or misspelled. The network and the web server are fine.
:::

=== A small company server | 2
One server gives a LAN its addresses, names, web page and email. This lab has no command line at all.
--- topo
node S1 2960 400 130
node SRV server 400 280
node PC1 pc 180 130
node PC2 pc 620 130
link SRV Fa0 S1 Fa0/1
link PC1 Fa0 S1 Fa0/2
link PC2 Fa0 S1 Fa0/3
--- addr
SRV 192.168.1.5/24 - 192.168.1.5
PC1 dhcp
PC2 dhcp
--- steps
1. Give SRV its static address. Its DNS server is itself.
2. In **DHCP**, change `serverPool`: DNS server 192.168.1.5, start address 192.168.1.100, mask 255.255.255.0, 50 users. Click Save and turn the service on.
3. In **DNS**, turn it on and add `www.shop.test` and `mail.shop.test`, both pointing to 192.168.1.5.
4. In **HTTP**, edit `index.html` and write your own heading.
5. In **EMAIL**, set the domain `shop.test` and add the users `ana` and `ben`.
6. Set both PCs to DHCP. Set up Email on each, with `mail.shop.test` as both incoming and outgoing server.
--- test
- Both PCs get an address from .100 upward.
- `nslookup www.shop.test` answers 192.168.1.5.
- The browser on PC1 shows your page at `http://www.shop.test`.
- Ana sends an email to `ben@shop.test`, and Ben receives it.
--- hint
If the PCs show 169.254 addresses, check that the DHCP service is **On** and that you clicked Save.
--- reach
PC1 SRV tcp/80 yes

@@@ nat | NAT and PAT | Many private addresses behind one public address.
## Why

Private addresses such as 192.168.1.10 do not exist on the internet. A router at the edge replaces them with a public one. This is **NAT**, network address translation.

| Kind | Does | Use |
|---|---|---|
| Static NAT | One private address is always one public address | A server that must be reachable from outside |
| Dynamic NAT | Private addresses share a pool of public ones | Rare today |
| PAT (overload) | Many private addresses share **one** public address, separated by port numbers | Every home and office |

## The words

- **Inside local**: the private address of your PC.
- **Inside global**: the public address the world sees.
- **Outside global**: the address of the server you talk to.

## PAT

```ios 2911
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface gigabitEthernet 0/1 overload
interface gigabitEthernet 0/0
 ip nat inside
interface gigabitEthernet 0/1
 ip nat outside
```

Three parts, and all are needed: **who** may be translated (the access list), **to what** (the address of G0/1, shared by everyone), and **which side is which**.

## Static NAT

```ios 2911
ip nat inside source static 192.168.1.5 203.0.113.5
```

Now anyone outside can reach the server at 203.0.113.5.

```exec 2911
show ip nat translations
show ip nat statistics
clear ip nat translation *
```

NAT is not a firewall, even though it hides your PCs. Control access with access lists, which come later in the course.

:::quiz
PAT works for PC1, but PC2 with address 192.168.2.10 cannot reach the internet. What do you look at first?
:::answer
The access list. It only permits 192.168.1.0/24, so PC2 is not translated and its packets leave with a private address. Also check that its interface has `ip nat inside`.
:::

=== Share one public address | 2
Two PCs share the router's public address, and an inside server gets its own.
--- topo
node ISP 2911 200 90
node R1 2911 420 90
node S1 2960 620 180
node WEB server 200 250
node PC1 pc 480 310
node PC2 pc 620 310
node SRV server 750 310
link R1 G0/1 ISP G0/1
link WEB Fa0 ISP G0/0
link S1 G0/1 R1 G0/0
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
link SRV Fa0 S1 Fa0/3
--- addr
WEB 198.51.100.10/24 198.51.100.1
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.1.11/24 192.168.1.1
SRV 192.168.1.5/24 192.168.1.1
--- steps
1. Configure all interfaces. ISP gets **no** route to 192.168.1.0, exactly like the real internet.
2. On R1, add a default route to ISP. Ping from PC1 to WEB. It fails: the packet arrives, but the answer has nowhere to go.
3. Mark the inside and outside interfaces on R1.
4. Permit 192.168.1.0/24 in access list 1 and use PAT on G0/1.
5. Map the server 192.168.1.5 to **203.0.113.5** with static NAT.
--- test
- PC1 and PC2 can ping 198.51.100.10 and open its web page.
- From WEB, the browser opens `http://203.0.113.5` and shows the page of SRV.
- `show ip nat translations` on R1 shows both PCs behind 203.0.113.2, with different ports.
--- hint
Translations disappear quickly. Run the ping, then type the show command right after it.
--- config ISP
hostname ISP
interface gigabitEthernet 0/0
 ip address 198.51.100.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.1 255.255.255.240
 no shutdown
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 ip nat inside
 no shutdown
interface gigabitEthernet 0/1
 ip address 203.0.113.2 255.255.255.240
 ip nat outside
 no shutdown
exit
ip route 0.0.0.0 0.0.0.0 203.0.113.1
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface gigabitEthernet 0/1 overload
ip nat inside source static 192.168.1.5 203.0.113.5
--- reach
PC1 WEB icmp yes
PC2 WEB tcp/80 yes
WEB 203.0.113.5 tcp/80 yes
WEB 192.168.1.10 icmp no

@@@ manage | Time, logs and monitoring | NTP, Syslog and SNMP.
## Know when it happened

A log is only useful if the clock is right. **NTP** copies the time from a server:

```ios 2911
ntp server 192.168.1.5
service timestamps log datetime msec
```

```exec 2911
show clock
show ntp status
```

The time can take a few minutes to match. Fast Forward Time helps.

## Syslog

Devices report events: a port went down, someone changed the configuration. By default you only see them on the console. Send them to a server to keep them:

```ios 2911
logging host 192.168.1.5
logging trap debugging
```

Every message has a level. Lower is more serious:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Emergency | Alert | Critical | Error | Warning | Notice | Info | Debug |

Choosing a level sends that level **and everything more serious**.

A message such as `%LINK-5-CHANGED: Interface GigabitEthernet0/1, changed state to down` has the part of the system, the level (5) and a short name, then the text.

## SNMP

**SNMP** lets a monitoring program ask a device about its state, such as traffic and uptime. Versions 1 and 2c use a **community string**, which is a plain text password:

```ios 2911
snmp-server community lab-read RO
```

RO means read only. Never use the well known names `public` and `private`. Real networks should use version 3, which encrypts.

:::quiz
You set `logging trap warnings`. Will the server receive a message of level 5?
:::answer
No. Warnings is level 4, so the server receives levels 0 to 4. Level 5 is less serious.
:::

=== Central logs with the right time | 2
Collect the messages of a router and a switch on one server, with correct time stamps.
--- topo
node R1 2911 620 90
node S1 2960 400 90
node SRV server 220 230
node PC1 pc 400 230
link S1 G0/1 R1 G0/0
link SRV Fa0 S1 Fa0/1
link PC1 Fa0 S1 Fa0/2
--- addr
SRV 192.168.1.5/24 192.168.1.1
PC1 192.168.1.10/24 192.168.1.1
--- steps
1. On SRV, turn on **NTP** and **SYSLOG** under Services.
2. On R1, configure G0/0. On S1, give VLAN 1 its address and set the default gateway.
3. On both, use SRV as the NTP server.
4. On both, turn on time stamps with milliseconds for log messages, and send all levels up to debugging to SRV.
5. On R1, add the read-only SNMP community `lab-read`.
6. Create a loopback interface on R1 and turn it off and on, to cause some events.
--- test
- `show clock` on R1 matches the time on SRV.
- The Syslog page on SRV lists messages from R1.
- PC1, **Desktop**, **MIB Browser**: click Advanced, enter 192.168.1.1 and `lab-read`, then read a value such as sysName.
--- hint
If the time does not change, wait or fast forward. If nothing reaches the server, check that the device can ping 192.168.1.5.
--- config R1
hostname R1
service timestamps log datetime msec
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
exit
ntp server 192.168.1.5
logging host 192.168.1.5
logging trap debugging
snmp-server community lab-read RO
--- config S1
hostname S1
service timestamps log datetime msec
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
exit
ip default-gateway 192.168.1.1
ntp server 192.168.1.5
logging host 192.168.1.5
logging trap debugging
--- reach
R1 SRV icmp yes
S1 SRV icmp yes

@@@ wifi | Wi-Fi | Build a home network and secure it.
## Radio basics

A wireless router at home is three devices in one: a **router**, a **switch** and an **access point**. The name of a wireless network is its **SSID**.

| Band | Range | Speed | Channels to use |
|---|---|---|---|
| 2.4 GHz | Longer, goes through walls better | Slower, often crowded | 1, 6, 11. These do not overlap |
| 5 GHz | Shorter | Faster | Many |

Two access points close to each other should use different channels.

## Security

| Method | Verdict |
|---|---|
| Open | Anyone can join and listen |
| WEP | Broken for many years. Never use it |
| WPA | Old |
| WPA2 with AES | Good, with a long password |
| WPA3 | Best, where the devices support it |

- **Personal** (PSK) means one password for everyone.
- **Enterprise** means that each person has their own login, checked by a RADIUS server.

Also change the **admin password** of the router itself. Default passwords are public knowledge.

## Bigger networks

A home has one access point that is configured by itself. A company has hundreds, all controlled by a **wireless LAN controller** (WLC). You configure the controller, and it configures every access point. Your Packet Tracer has sample files for this: choose **File**, **Open Samples** and look in Networking, Wireless.

:::quiz
A laptop shows a strong Wi-Fi signal but has no internet. Is the Wi-Fi password wrong?
:::answer
No. With a wrong password it would not connect at all. The radio part works. Check the address, the gateway and DNS, then the router's own connection to the provider.
:::

=== A secure home network | 1
Connect a laptop and a phone by Wi-Fi and a PC by cable.
--- topo
node Home ap 400 110
node PC1 pc 160 110
node Laptop laptop 300 270
node Phone phone 500 270
link PC1 Fa0 Home LAN
wifi Laptop Home
wifi Phone Home
--- noaddr
--- steps
1. Place a **Home Router** from the wireless devices, a PC, a **Laptop** and a **Smart Device** (the phone).
2. Connect the PC to a **LAN** port, not to the Internet port. Set the PC to DHCP.
3. The laptop has a cable card. Turn it off on the Physical tab, drag the card out, drag in the **WPC300N** wireless card, and turn it on.
4. On the PC, find the gateway with `ipconfig`. Or open the router and use its **GUI** tab directly.
5. Under Wireless, set the 2.4 GHz network name to `HomeLab`. Under Wireless Security, choose **WPA2 Personal**, AES and a long password. Save the settings.
6. On the laptop, use **Desktop**, **PC Wireless**, **Connect**. On the phone, use **Config**, **Wireless0** and type the name and password.
--- test
- Dashed lines appear between the router and both wireless devices.
- The laptop and the phone got an address from the router.
- The laptop can ping the PC.
- With a wrong password on the phone, the line disappears.
--- hint
If a device stays disconnected, compare the network name exactly, with capital letters, then the security type, then the password. The laptop must be off before you change its card.

@@@ iot | Smart devices | Connect sensors and lights, and let them react to each other.
## Things

Packet Tracer can simulate the **Internet of Things**: doors, lamps, fans, motion detectors and more. They are in the component box under **End Devices**, in groups such as Home and Smart City.

To control things from a distance, they must be registered in one place, either a **Home Gateway** or the **IoT service** on a server.

Many things also react to your mouse: hold **Alt** and click a lamp to turn it on, or hold Alt and move the mouse over a motion detector.

## Conditions

In the IoT Monitor you can write rules without programming: **if** the motion detector is on, **then** turn on the lamp.

## Programming

For more freedom, there are small boards: the **MCU** (like an Arduino) and the **SBC** (like a Raspberry Pi). They run Python or JavaScript inside Packet Tracer. This Python program makes a lamp on pin 1 blink:

```python
from gpio import *
from time import *

def main():
    pinMode(1, OUT)
    while True:
        digitalWrite(1, HIGH)
        delay(1000)
        digitalWrite(1, LOW)
        delay(1000)

if __name__ == "__main__":
    main()
```

Open the board, choose the **Programming** tab, create a new project and press Run. Connect the lamp to slot D1 with the **IoT Custom Cable**.

:::quiz
Why do security experts put smart devices in their own VLAN?
:::answer
They rarely get updates and are easy to break into. In a separate VLAN, a hacked camera cannot reach the PCs with your data.
:::

=== A lamp that sees you | 2
Turn on a lamp automatically when something moves.
--- topo
node Gateway ap 400 100
node Motion thing 170 230
node Lamp thing 400 260
node Tablet phone 630 230
wifi Motion Gateway
wifi Lamp Gateway
wifi Tablet Gateway
--- noaddr
--- steps
1. Place a **Home Gateway**, a **Motion Detector**, a **Light** and a **Tablet PC**. Look at the wireless name of the gateway under **Config**, **Wireless**.
2. Open the lamp, click **Advanced**, and in **I/O Config** choose a wireless network adapter if it has none. In **Config**, **Wireless0**, enter the name of the gateway.
3. In the **Config**, **Settings** of the lamp, choose **Home Gateway** as the IoT server. Do steps 2 and 3 for the motion detector too.
4. Connect the tablet to the same wireless network. Open **Desktop**, **IoT Monitor** and log in. The form shows the address and the default login.
5. In **Conditions**, add two rules: when the motion detector is on, set the light to On, and when it is off, set the light to Off.
--- test
- Both things appear in the IoT Monitor.
- Hold Alt and move the mouse over the motion detector. The lamp turns on.
- A short time after you stop, the lamp turns off.
--- hint
If a thing does not appear in the monitor, check its wireless name first, then that it has an address, then the IoT server setting.

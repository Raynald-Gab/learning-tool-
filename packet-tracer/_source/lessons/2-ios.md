PART Cisco command line

@@@ ios | The IOS command line | Modes, shortcuts, saving, and the first settings on every device.
## Modes

Cisco devices run an operating system called **IOS**. What you can type depends on the mode, and the prompt shows the mode:

| Prompt | Mode | How to get there |
|---|---|---|
| `Switch>` | User EXEC: look at a few things | Press Enter |
| `Switch#` | Privileged EXEC: look at everything, save, restart | `enable` |
| `Switch(config)#` | Global configuration: change the device | `configure terminal` |
| `Switch(config-if)#` | Settings of one interface | `interface g0/1` |
| `Switch(config-line)#` | Settings of a login line | `line console 0` |

`exit` goes back one level. `end` or Ctrl+Z goes straight back to `#`.

A new router asks: Would you like to enter the initial configuration dialog? Type **no**.

## Let IOS help you

- `?` lists what you can type next. `show ?` lists everything after show.
- **Tab** completes a word. `conf t` works as short for `configure terminal`, because IOS accepts any unique start.
- The **up arrow** repeats earlier commands.
- `no` in front of a command removes it, such as `no shutdown`.
- `do` runs a `#` command from configuration mode, such as `do show ip interface brief`.

| Message | Meaning |
|---|---|
| `% Invalid input detected at '^' marker.` | A typing mistake, or the wrong mode. Look where the `^` points |
| `% Incomplete command.` | Something is missing at the end. Type `?` |
| `% Ambiguous command` | The short form matches more than one command |

## The first settings

These go on every router and switch:

```ios 2960
hostname S1
no ip domain-lookup
enable secret class
service password-encryption
banner motd #Authorized access only#
line console 0
 password cisco
 login
line vty 0 15
 password cisco
 login
```

- `enable secret` protects the `#` mode. It is stored as a hash. The older `enable password` is not safe.
- `line console 0` is the physical console port. `line vty 0 15` are the 16 remote logins.
- `login` is what makes the line ask for the password.
- `no ip domain-lookup` stops IOS from treating a typing mistake as a website name and making you wait.
- The banner sits between two characters of your choice, here `#`.

These short passwords are only for practice. Never use them on a real device.

## An address for a switch

A switch works without an IP address, but you need one to manage it over the network. It goes on a virtual interface:

```ios 2960
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
exit
ip default-gateway 192.168.1.1
```

## Save your work

| Name | Where | After a restart |
|---|---|---|
| running-config | RAM | Lost |
| startup-config | NVRAM | Kept |

```exec 2960
copy running-config startup-config
show running-config
show startup-config
show ip interface brief
```

Press Enter when it asks for a file name. `write memory` does the same as the copy command. Do this on each device, **and** save the `.pkt` file.

:::quiz
You set `password cisco` on `line console 0` but the console never asks for it. What is missing?
:::answer
`login`. The password is only stored until `login` tells the line to ask for it.
:::

=== Set up a switch | 1
Give S1 a name, passwords and an address so that you can manage it from PC1.
--- topo
node S1 2960 400 90
node PC1 pc 190 230
node PC2 pc 610 230
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S1 Fa0/2
--- addr
PC1 192.168.1.11/24 192.168.1.1
PC2 192.168.1.12/24 192.168.1.1
--- steps
1. Name the switch **S1** and turn off domain lookup.
2. Set the enable secret to `class`.
3. Set the password `cisco` on the console and on all vty lines, and make both ask for it.
4. Encrypt the plain passwords and add a warning banner.
5. Give **VLAN 1** the address in the table and turn it on. Set the default gateway to 192.168.1.1.
6. Save the configuration.
--- test
- Type `exit` until you are logged out. The console shows your banner and asks for a password.
- PC1 can ping 192.168.1.2.
- On PC1, `telnet 192.168.1.2` in the Command Prompt lets you log in.
--- hint
If the ping fails, use `show ip interface brief` and look at Vlan1. If it says administratively down, you forgot `no shutdown`.
--- config S1
hostname S1
no ip domain-lookup
enable secret class
service password-encryption
banner motd #Authorized access only#
line console 0
 password cisco
 login
line vty 0 15
 password cisco
 login
interface vlan 1
 ip address 192.168.1.2 255.255.255.0
 no shutdown
exit
ip default-gateway 192.168.1.1
--- reach
PC1 S1 icmp yes
PC1 S1 tcp/23 yes

@@@ router | Your first router | Connect two networks and read the routing table.
## What a router needs

A router joins networks. Each interface sits in a **different** network, and its address is the default gateway for the PCs there.

```ios 2911
hostname R1
interface gigabitEthernet 0/0
 description LAN of Sales
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 description LAN of HR
 ip address 192.168.2.1 255.255.255.0
 no shutdown
```

You can move from one interface to the next without `exit`.

## Reading the state

```exec 2911
show ip interface brief
```
```out
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     192.168.1.1     YES manual up                    up
GigabitEthernet0/1     192.168.2.1     YES manual up                    up
GigabitEthernet0/2     unassigned      YES unset  administratively down down
```

| Status / Protocol | Meaning |
|---|---|
| up / up | Working |
| administratively down / down | Someone needs to type `no shutdown` |
| down / down | A cable problem, or the other end is off |
| up / down | The cable is fine, but the two ends do not understand each other |

## The routing table

```exec 2911
show ip route
```
```out
C    192.168.1.0/24 is directly connected, GigabitEthernet0/0
L    192.168.1.1/32 is directly connected, GigabitEthernet0/0
C    192.168.2.0/24 is directly connected, GigabitEthernet0/1
L    192.168.2.1/32 is directly connected, GigabitEthernet0/1
```

**C** is a connected network. **L** is the router's own address in it. For each packet, the router looks for the route that matches the destination most exactly. If there is none, it **drops** the packet.

:::quiz
PC1 can ping its gateway 192.168.1.1 but not PC2 in the other network. The router is correct. What do you check next?
:::answer
The default gateway on **PC2**. The ping may arrive, but PC2 cannot send the answer back without a gateway. Traffic must work in both directions.
:::

=== Two networks, one router | 1
Let the PCs in two networks talk to each other.
--- topo
node R1 2911 400 70
node S1 2960 200 170
node S2 2960 600 170
node PC1 pc 200 310
node PC2 pc 600 310
link S1 G0/1 R1 G0/0
link S2 G0/1 R1 G0/1
link PC1 Fa0 S1 Fa0/1
link PC2 Fa0 S2 Fa0/1
--- addr
PC1 192.168.1.10/24 192.168.1.1
PC2 192.168.2.10/24 192.168.2.1
--- steps
1. Build it. The switches need no configuration.
2. Name the router **R1**.
3. Configure and turn on both interfaces.
4. Set the PCs, this time **with** the default gateway.
5. Save on R1.
--- test
- `show ip interface brief` shows both interfaces up / up.
- PC1 can ping PC2.
- On PC1, `tracert 192.168.2.10` shows two hops: the router, then PC2.
--- hint
Test in small steps: PC1 to its own gateway, then to 192.168.2.1, then to PC2. The first step that fails is where the problem is.
--- config R1
hostname R1
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface gigabitEthernet 0/1
 ip address 192.168.2.1 255.255.255.0
 no shutdown
--- reach
PC1 PC2 icmp yes
PC2 R1 icmp yes

@@@ ssh | Secure remote access with SSH | Replace Telnet with encrypted logins and named users.
## Why not Telnet

Telnet sends everything as plain text, including the password. Anyone who captures the traffic can read it. **SSH** does the same job encrypted.

## The recipe

SSH needs four things: a hostname, a domain name, a user, and a pair of RSA keys.

```ios 2911
hostname R1
ip domain-name lab.local
username admin privilege 15 secret Str0ngPass
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
line vty 0 4
 login local
 transport input ssh
 exec-timeout 5 0
```

- `login local` asks for a **user name and password** from the `username` list.
- `transport input ssh` refuses Telnet.
- `exec-timeout 5 0` logs you out after 5 minutes without typing.
- Privilege 15 puts the user directly into `#` mode.

On a 2960, use `crypto key generate rsa` and type the size when it asks.

From a PC, the option is a small letter L:

```text
ssh -l admin 192.168.1.1
```

Check it with:

```exec 2911
show ip ssh
show ssh
```

:::quiz
`crypto key generate rsa` complains and refuses to work. You have a user and a password. What did you forget?
:::answer
Probably the hostname or the domain name. The key is named after both, so the router refuses while the hostname is still the default `Router` or there is no domain name.
:::

=== SSH only | 2
Let PC1 manage R1 by SSH, and make sure Telnet no longer works.
--- topo
node R1 2911 620 150
node S1 2960 400 150
node PC1 pc 180 150
link PC1 Fa0 S1 Fa0/1
link S1 G0/1 R1 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
--- steps
1. Name the router **R1** and configure G0/0.
2. Set the enable secret to `class` and the domain name to `lab.local`.
3. Create the user `admin` with privilege 15 and a secret of your choice.
4. Generate a 2048 bit key and use SSH version 2 only.
5. On vty 0 4, ask for a user name, allow only SSH, and log out after 5 idle minutes.
--- test
- `ssh -l admin 192.168.1.1` on PC1 logs you in and shows `R1#`.
- `telnet 192.168.1.1` on PC1 is refused.
--- hint
If SSH asks for a password but always refuses it, check that the line uses `login local`, not `login`.
--- config R1
hostname R1
enable secret class
ip domain-name lab.local
username admin privilege 15 secret Str0ngPass
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
interface gigabitEthernet 0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
line vty 0 4
 login local
 transport input ssh
 exec-timeout 5 0
--- reach
PC1 R1 tcp/22 yes
PC1 R1 tcp/23 no

@@@ inspect | Look around and back up | The show commands that matter, finding neighbours, and saving a copy to a server.
## Show commands worth knowing

| Question | Command |
|---|---|
| Which interfaces work? | `show ip interface brief` |
| Errors, speed, MAC of a port? | `show interfaces g0/0` |
| Where will packets go? | `show ip route` |
| Which MAC is on which port? | `show mac address-table` (switch) |
| Which IP has which MAC? | `show arp` |
| What is configured? | `show running-config` |
| Model, IOS version, uptime? | `show version` |

You can cut long output down with a pipe:

```exec 2911
show running-config | include ip route
show running-config | begin line vty
```

When you see `--More--`, press Space for the next page or Q to stop.

## Who is connected to me?

**CDP** is a Cisco protocol that tells directly connected devices about each other. **LLDP** is the open standard that does the same.

```exec 2911
show cdp neighbors
show cdp neighbors detail
show lldp neighbors
```

LLDP is off until you turn it on:

```ios 2911
lldp run
```

With `detail` you can draw a map of a network that nobody documented. For the same reason, turn CDP off toward the internet with `no cdp enable` on that interface.

## Back up to a TFTP server

```exec 2911
copy running-config tftp:
copy tftp: running-config
```

IOS asks for the server address and a file name. Copying **into** the running-config merges the lines with what is already there. It does not replace it.

:::quiz
You restore a backup into the running-config. An interface that you turned off by mistake stays off. Why?
:::answer
The backup does not contain `no shutdown`, because a normal, working interface shows no line about it. Merging therefore leaves the interface as it is. Turn it on by hand.
:::

=== Back up and recover | 2
Save the configuration of R1 to a server, delete it, and bring it back.
--- topo
node R1 2911 620 80
node S1 2960 400 150
node SRV server 180 230
node PC1 pc 180 80
link PC1 Fa0 S1 Fa0/1
link SRV Fa0 S1 Fa0/2
link S1 G0/1 R1 G0/0
--- addr
PC1 192.168.1.10/24 192.168.1.1
SRV 192.168.1.5/24 192.168.1.1
--- steps
1. Configure R1 with its name, the G0/0 address, and a description `LAN` on G0/0. Turn LLDP on.
2. Check that R1 can ping 192.168.1.5.
3. Run `copy running-config tftp:` and send it to the server as `R1-backup`.
4. On SRV, open **Services**, **TFTP** and find the file.
5. On R1, run `erase startup-config`, then `reload`. Do not save when it asks. The router starts empty.
6. Give G0/0 its address again by hand, then restore the backup from the server.
--- test
- The prompt changes back to `R1#` after the restore.
- `show cdp neighbors` lists the switch.
- PC1 can ping 192.168.1.1.
--- hint
After the reload, answer no to the setup dialog. The router needs an address and `no shutdown` on G0/0 before it can reach the server at all.
--- config R1
hostname R1
lldp run
interface gigabitEthernet 0/0
 description LAN
 ip address 192.168.1.1 255.255.255.0
 no shutdown
--- reach
PC1 R1 icmp yes
R1 SRV icmp yes

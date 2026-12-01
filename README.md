# Run-Length Stream Encoder

Encode accepted bytes as (symbol,count) pairs, with counts from 1 to 255. Mark the final byte of each nonempty message with in_last. A producer holds its data and last flag while valid is high and ready is low. The output register holds both fields through backpressure.

[Interactive demo](https://thinh-2149.github.io/run-length-encoder/) · [GitHub Actions](https://github.com/Thinh-2149/run-length-encoder/actions/workflows/verify.yml)

## Block diagram

```mermaid
flowchart LR
    n0["Input handshake"]
    n1["Run accumulator"]
    n2["Output holding register"]
    n3["Receiver"]
    n0 --> n1 --> n2 --> n3
```

## Signal interface

| Signal | Direction | Width | Meaning |
| --- | --- | ---: | --- |
| `clk` | Input | 1 | Rising-edge clock. |
| `rst` | Input | 1 | Synchronous active-high reset. |
| `in_valid` | Input | 1 | Producer presents a byte. |
| `in_byte` | Input | 8 | Byte to encode. |
| `in_last` | Input | 1 | Last byte of the current message. |
| `out_ready` | Input | 1 | Receiver can accept a pair. |
| `in_ready` | Output | 1 | Current input may transfer. |
| `out_valid` | Output | 1 | An encoded pair is available. |
| `symbol` | Output | 8 | Output byte value. |
| `count` | Output | 8 | Run length, 1 through 255. |

All sequential state changes on the rising edge of `clk`. Assert `rst` high across a rising edge to reset the controller. Inputs are assumed synchronous in this educational design.

## Try the lab

- **Flush final B.** AAAAB gives A×4 and B×1.
- **Split a full run.** 256 As give A×255 and A×1.
- **Pause the receiver.** Hold the pair until accepted.

The live controls use an independent JavaScript model. Open **Recorded RTL samples** for post-edge values written by the SystemVerilog testbench. Hardware ports are hexadecimal, and the cycle counter is decimal. The sample viewer lets you choose any contiguous window from the run.

## Reproduce

On Ubuntu, install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run:

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The self-checking testbench stops on the first mismatch. The script also synthesizes the design and checks the netlist with Yosys. The **rtl-verification** Actions artifact includes `trace.vcd`, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. After deployment, a browser check opens the public page at 390 px, runs the three scenarios, checks the source link and opens the recorded samples.

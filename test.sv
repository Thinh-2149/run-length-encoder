`timescale 1ns/1ps
module test;
    logic clk;
    logic rst;
    logic in_valid;
    logic [7:0] in_byte;
    logic in_last;
    logic out_ready;
    logic in_ready;
    logic out_valid;
    logic [7:0] symbol;
    logic [7:0] count;
    run_length_encoder dut(.*);
    integer csv, cycle=0, checks=0, i;
    task tick;
        begin
            #4; clk=1; #1; cycle=cycle+1;
            $fwrite(csv,"%0d,%0h,%0h,%0h,%0h,%0h,%0h,%0h,%0h\n",cycle,in_valid,in_byte,in_last,out_ready,in_ready,out_valid,symbol,count);
            #4; clk=0; #1;
        end
    endtask
    task check(input logic passed, input string message);
        begin
            checks=checks+1;
            if(passed !== 1'b1) $fatal(1,"Cycle %0d: %s",cycle,message);
        end
    endtask
integer received=0;
logic [15:0] pairs [0:15];
always @(posedge clk) if(!rst && out_ready && out_valid) begin
    pairs[received]={symbol,count}; received=received+1;
end
task send_byte(input [7:0] value,input bit last_byte);
    begin
        in_byte=value; in_last=last_byte; in_valid=1; #1;
        while(!in_ready) tick;
        tick; in_valid=0; in_last=0;
    end
endtask
    initial begin
        $dumpfile("build/trace.vcd"); $dumpvars(0,test);
        csv=$fopen("build/samples.csv","w");
        if(!csv) $fatal(1,"Cannot open sample file");
        $fdisplay(csv,"cycle,in_valid,in_byte,in_last,out_ready,in_ready,out_valid,symbol,count");
        clk=0; rst=1; in_valid=0; in_byte=0; in_last=0; out_ready=0;
        tick; rst=0;
        out_ready=1;
        repeat(4) send_byte("A",0); send_byte("B",1); tick;
        check(received==2 && pairs[0]==16'h4104 && pairs[1]==16'h4201,"AAAAB and final flush");
        repeat(255) send_byte("A",0); send_byte("A",1); tick;
        check(received==4 && pairs[2]==16'h41ff && pairs[3]==16'h4101,"split 256 identical bytes");
        out_ready=0; send_byte("C",1);
        repeat(7) begin tick; check(out_valid && symbol=="C" && count==1,"stable stalled pair"); end
        out_ready=1; tick; check(received==5 && pairs[4]==16'h4301,"resume exactly once");
        $display("PASS: %0d checks, %0d clock edges",checks,cycle);
        $fclose(csv); $finish;
    end
    initial begin #1000000; $fatal(1,"Testbench timeout"); end
endmodule

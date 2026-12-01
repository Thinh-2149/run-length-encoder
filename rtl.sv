module run_length_encoder(
    input logic clk,
    input logic rst,
    input logic in_valid,
    input logic [7:0] in_byte,
    input logic in_last,
    input logic out_ready,
    output logic in_ready,
    output logic out_valid,
    output logic [7:0] symbol,
    output logic [7:0] count
);
logic [7:0] run_symbol, run_count;
wire slot_free = !out_valid || out_ready;
wire split_run = in_valid && run_count!=0 && (in_byte!=run_symbol || run_count==255);
assign in_ready = slot_free && !split_run;
always_ff @(posedge clk) begin
    if(rst) begin
        run_symbol<=0; run_count<=0; out_valid<=0; symbol<=0; count<=0;
    end else if(slot_free) begin
        out_valid<=0;
        if(split_run) begin
            symbol<=run_symbol; count<=run_count; out_valid<=1; run_count<=0;
        end else if(in_valid) begin
            run_symbol<=in_byte;
            if(in_last) begin
                symbol<=in_byte; count<=run_count+1'b1; out_valid<=1; run_count<=0;
            end else run_count<=run_count+1'b1;
        end
    end
end
endmodule

package com.example.SIST25.locadora.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class NovaLocacaoRequest {
    @NotNull
    private Long clienteId;
    @NotNull
    private Long veiculoId;
    @NotNull
    private LocalDate dataRetirada;
    @NotNull
    private LocalDate dataPrevistaDevolucao;

    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public Long getVeiculoId() { return veiculoId; }
    public void setVeiculoId(Long veiculoId) { this.veiculoId = veiculoId; }
    public LocalDate getDataRetirada() { return dataRetirada; }
    public void setDataRetirada(LocalDate dataRetirada) { this.dataRetirada = dataRetirada; }
    public LocalDate getDataPrevistaDevolucao() { return dataPrevistaDevolucao; }
    public void setDataPrevistaDevolucao(LocalDate dataPrevistaDevolucao) { this.dataPrevistaDevolucao = dataPrevistaDevolucao; }
}

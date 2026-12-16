package com.example.SIST25.locadora.dto;

import java.time.LocalDate;

public class DevolucaoRequest {
    private LocalDate dataDevolucaoReal;

    public LocalDate getDataDevolucaoReal() { return dataDevolucaoReal; }
    public void setDataDevolucaoReal(LocalDate dataDevolucaoReal) { this.dataDevolucaoReal = dataDevolucaoReal; }
}

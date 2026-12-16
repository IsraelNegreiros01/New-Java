package com.example.SIST25.locadora.controller;

import com.example.SIST25.locadora.dto.DevolucaoRequest;
import com.example.SIST25.locadora.dto.NovaLocacaoRequest;
import com.example.SIST25.locadora.model.Locacao;
import com.example.SIST25.locadora.model.StatusLocacao;
import com.example.SIST25.locadora.service.LocacaoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/locacoes")
public class LocacaoController {

    private final LocacaoService service;

    public LocacaoController(LocacaoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Locacao> listar(@RequestParam(required = false) StatusLocacao status) {
        return (status != null) ? service.relatorioPorStatus(status) : service.listarTodas();
    }

    @PostMapping
    public ResponseEntity<?> abrir(@Valid @RequestBody NovaLocacaoRequest req) {
        try {
            return ResponseEntity.ok(service.abrirLocacao(req));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }

    @PutMapping("/{id}/devolucao")
    public ResponseEntity<?> devolver(@PathVariable Long id, @RequestBody(required = false) DevolucaoRequest req) {
        try {
            return ResponseEntity.ok(service.registrarDevolucao(id, req != null ? req.getDataDevolucaoReal() : null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }
}

package com.example.SIST25.locadora.controller;

import com.example.SIST25.locadora.model.StatusVeiculo;
import com.example.SIST25.locadora.model.Veiculo;
import com.example.SIST25.locadora.repository.VeiculoRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/veiculos")
public class VeiculoController {

    private final VeiculoRepository repo;

    public VeiculoController(VeiculoRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Veiculo> listar(@RequestParam(required = false) StatusVeiculo status) {
        return (status != null) ? repo.findByStatus(status) : repo.findAll();
    }

    @PostMapping
    public Veiculo criar(@Valid @RequestBody Veiculo veiculo) {
        veiculo.setId(null);
        if (veiculo.getStatus() == null) veiculo.setStatus(StatusVeiculo.DISPONIVEL);
        return repo.save(veiculo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Veiculo> atualizar(@PathVariable Long id, @Valid @RequestBody Veiculo dados) {
        return repo.findById(id).map(v -> {
            v.setPlaca(dados.getPlaca());
            v.setModelo(dados.getModelo());
            v.setMarca(dados.getMarca());
            v.setAno(dados.getAno());
            v.setValorDiaria(dados.getValorDiaria());
            if (dados.getStatus() != null) v.setStatus(dados.getStatus());
            return ResponseEntity.ok(repo.save(v));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

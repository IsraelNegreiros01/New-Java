package com.example.SIST25.locadora.controller;

import com.example.SIST25.locadora.model.Cliente;
import com.example.SIST25.locadora.repository.ClienteRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteRepository repo;

    public ClienteController(ClienteRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Cliente> listar() { return repo.findAll(); }

    @PostMapping
    public Cliente criar(@Valid @RequestBody Cliente cliente) {
        cliente.setId(null);
        return repo.save(cliente);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cliente> atualizar(@PathVariable Long id, @Valid @RequestBody Cliente dados) {
        return repo.findById(id).map(c -> {
            c.setNome(dados.getNome());
            c.setCpf(dados.getCpf());
            c.setCnh(dados.getCnh());
            c.setTelefone(dados.getTelefone());
            return ResponseEntity.ok(repo.save(c));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

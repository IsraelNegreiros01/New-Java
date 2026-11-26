package com.example.SIST25.Estoque.controller;


import com.example.SIST25.Estoque.model.Produto;
import com.example.SIST25.Estoque.repository.ProdutoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
public class ProdutoController {

    @Autowired
    private ProdutoRepository repository;

    @GetMapping("/")
    public String listarProdutos(@RequestParam(value = "busca", required = false) String busca, Model model) {
        List<Produto> produtos;
        if (busca != null && !busca.trim().isEmpty()) {
            produtos = repository.findByNomeContainingIgnoreCase(busca.trim());
        } else {
            produtos = repository.findAll();
        }

        int totalItens = produtos.stream()
                .mapToInt(Produto::getQuantidade)
                .sum();

        double valorTotalGeral = produtos.stream()
                .mapToDouble(Produto::calcularValorTotalEstoque)
                .sum();

        model.addAttribute("produtos", produtos);
        model.addAttribute("novoProduto", new Produto());
        model.addAttribute("busca", busca != null ? busca : "");
        model.addAttribute("totalItens", totalItens);
        model.addAttribute("valorTotalGeral", valorTotalGeral);
        return "index";
    }

    @PostMapping("/salvar")
    public String salvarProduto(@ModelAttribute Produto produto) {
        repository.save(produto);
        return "redirect:/";
    }

    @GetMapping("/adicionar/{id}")
    public String adicionarUnidade(@PathVariable Long id) {
        Produto p = repository.findById(id).orElse(null);
        if (p != null) {
            p.adicionarEstoque(1);
            repository.save(p);
        }
        return "redirect:/";
    }

    @GetMapping("/remover/{id}")
    public String removerUnidade(@PathVariable Long id) {
        Produto p = repository.findById(id).orElse(null);
        if (p != null) {
            p.removerEstoque(1);
            repository.save(p);
        }
        return "redirect:/";
    }

    @GetMapping("/excluir/{id}")
    public String excluirProduto(@PathVariable Long id) {
        repository.deleteById(id);
        return "redirect:/";
    }
}

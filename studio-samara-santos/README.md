# Studio Samara Santos

Site institucional estático com blog em `blog/`, pronto para Vercel no domínio `https://studiosamarasantos.vercel.app/`.

## Publicação

- Raiz do projeto Vercel: esta pasta.
- Endereços públicos, canônicos e `sitemap.xml`: `studiosamarasantos.vercel.app`.
- `robots.txt` libera rastreamento e informa o sitemap; `llms.txt` resume o negócio para sistemas de busca e assistentes.
- As páginas incluem metadados próprios e dados estruturados locais.
- O sitemap lista as páginas e as fotografias principais da página inicial. `python scripts/audit_site.py` confere URLs canônicas, links internos, âncoras, imagens e dados estruturados.

## Conteúdo

- `image/` reúne logotipos transparentes, retrato da Samara, fachada com a placa do carro borrada, fotos do studio e resultados finalizados de cabelo.
- A foto de antes compartilhada não é usada no site.
- A abertura usa o resultado original de cabelo longo. A galeria mostra três resultados finais de cabelo e duas fotos do espaço, sem recortes das imagens; no celular, os resultados deslizam horizontalmente. As avaliações priorizam os relatos, sem repetir imagens do ambiente.
- Os artigos de sobrancelhas e henna usam cartões de texto enquanto não houver fotografias reais desses atendimentos.
- O endereço foi conferido no perfil do Google. Horários e telefone aguardam confirmação direta da Samara; o número usado no site fica em `config.js`.
- As avaliações em `index.html` são trechos de relatos públicos conferidos no perfil Google do espaço. A nota agregada não aparece no site porque o perfil também contém avaliações sobre a Adelmo Barbearia. Novos depoimentos e prints podem ser incluídos manualmente após conferência.
- O FAQ usa HTML nativo `<details>` e o mapa é incorporado com carregamento tardio.
- O layout usa somente cores claras para manter o tratamento do logo transparente em telas e modos diferentes.

## Pendências de conteúdo

- Confirmar com a Samara o número de WhatsApp e os horários definitivos.
- Obter fotos autorizadas de sobrancelhas e estética facial, além de prints autorizados de avaliações.
- Confirmar autoria e data real dos artigos antes de incluir `datePublished` ou assinatura pessoal no BlogPosting.

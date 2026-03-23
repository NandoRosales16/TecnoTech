import BN from "bn.js";
import * as web3 from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import * as web3 from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import type { TechStoreCrud } from "../target/types/tech_store_crud";

// Configure the client to use the local cluster
anchor.setProvider(anchor.AnchorProvider.env());

const program = anchor.workspace.TechStoreCrud as anchor.Program<TechStoreCrud>;


async function runTest() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.TechStoreCrud; // Nombre de tu programa en Playground

  const productName = "VPN-PRO-2026";
  const initialPrice = new anchor.BN(1000000); // 0.001 SOL

  // Derivar la dirección (PDA)
  const [productPda] = await web3.PublicKey.findProgramAddress(
    [Buffer.from("product"), provider.wallet.publicKey.toBuffer(), Buffer.from(productName)],
    program.programId
  );

  console.log("--- INICIANDO CRUD TECHSTORE ---");

  // 1. CREATE
  try {
    console.log("Creando producto...");
    await program.methods
      .createProduct(productName, initialPrice)
      .accounts({
        productAccount: productPda,
        admin: provider.wallet.publicKey,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc();
    console.log("OK: Producto en cadena.");
  } catch (e) {
    console.log("Nota: El producto ya existe o hubo un error.");
  }

  // 2. READ
  let data = await program.account.productAccount.fetch(productPda);
  console.log(`CONSULTA: ${data.name} | Precio: ${data.price.toString()} | Activo: ${data.isActive}`);

  // 3. UPDATE
  console.log("Actualizando precio...");
  await program.methods
    .updatePrice(new anchor.BN(2500000))
    .accounts({
      productAccount: productPda,
      admin: provider.wallet.publicKey,
    })
    .rpc();

  // 4. DELETE (Deactivate)
  console.log("Desactivando producto...");
  await program.methods
    .deactivate()
    .accounts({
      productAccount: productPda,
      admin: provider.wallet.publicKey,
    })
    .rpc();

  // Verificación Final
  data = await program.account.productAccount.fetch(productPda);
  console.log("ESTADO FINAL:");
  console.log(`Nombre: ${data.name} | Activo: ${data.isActive}`);
  console.log("--- PRUEBA FINALIZADA ---");
}

runTest();
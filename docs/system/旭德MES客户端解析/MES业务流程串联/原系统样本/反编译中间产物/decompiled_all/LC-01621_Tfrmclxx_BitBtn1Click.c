
/* WARNING: Type propagation algorithm not settling */

void BitBtn1Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  int *piVar2;
  int iVar3;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  int aiStack_10 [3];
  
  puStack_18 = &stack0xfffffffc;
  aiStack_10[2] = 0;
  aiStack_10[1] = 0;
  aiStack_10[0] = 0;
  puStack_1c = &UNK_008b8021;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  iVar3 = param_1 + 0x440;
  piVar2 = aiStack_10;
  cVar1 = FUN_005ad5a8(*(undefined4 *)PTR_DAT_00a7dcf8,0,aiStack_10 + 2,piVar2,aiStack_10 + 1);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3b4),aiStack_10[2]);
    *(int *)(param_1 + 0x444) = aiStack_10[0] + 1;
  }
  *in_FS_OFFSET = (int)piVar2;
  FUN_004048b8(aiStack_10 + 1,2,iVar3,&UNK_008b8028);
  return;
}

